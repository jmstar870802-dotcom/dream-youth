// 출석부(마스터/디테일) 조회와 저장
import "server-only";
import { db } from "@/server/db";
import { AttendEntry } from "@/lib/attend";
import { ATTEND_POINT_SE, POINT_CODE, toPoint } from "@/lib/point";
import { AttendMaster } from "@/types/types";

export async function listAttends(attendDate: string): Promise<AttendMaster[]> {
  return db.attendMaster.findMany({
    where: { attendDate },
    orderBy: [{ attendDate: "desc" }, { classId: "asc" }],
    include: { attendDetail: { orderBy: { memberId: "asc" } } },
  });
}

// from~to(양 끝 포함) 기간의 출석부
export async function listAttendsBetween(from: string, to: string): Promise<AttendMaster[]> {
  return db.attendMaster.findMany({
    where: { attendDate: { gte: from, lte: to } },
    orderBy: [{ attendDate: "desc" }, { classId: "asc" }],
    include: { attendDetail: { orderBy: { memberId: "asc" } } },
  });
}

// 같은 날짜·반의 출석부가 있으면 고치고 없으면 만든다.
export async function saveAttend(
  classId: string,
  attendDate: string,
  entries: AttendEntry[],
  userId: string,
): Promise<{ pointMissing: boolean }> {
  const now = new Date().toISOString();
  const ids = (yn: "Y" | "N") => entries.filter((e) => e.attendYn === yn).map((e) => e.memberId);
  const present = ids("Y");
  const absent = ids("N");

  return db.$transaction(async (tx) => {
    // 출석 포인트를 출석부에 맞춘다. 같은 날짜에 이미 있으면 다시 넣지 않는다.
    const where = { pointDate: attendDate, pointSe: ATTEND_POINT_SE };
    if (absent.length > 0) await tx.pointMgt.deleteMany({ where: { ...where, userId: { in: absent } } });

    let pointMissing = false;
    if (present.length > 0) {
      const code = await tx.codeDetail.findUnique({
        where: { cdField_cdSysDef: { cdField: POINT_CODE, cdSysDef: ATTEND_POINT_SE } },
      });
      const point = Number(toPoint(code?.cdConn1 ?? undefined));
      pointMissing = !point;
      if (point) {
        const saved = await tx.pointMgt.findMany({ where: { ...where, userId: { in: present } } });
        const done = new Set(saved.map((p) => p.userId));
        const data = present
          .filter((memberId) => !done.has(memberId))
          .map((memberId) => ({ ...where, userId: memberId, point, insertId: userId, insertDate: now }));
        if (data.length > 0) await tx.pointMgt.createMany({ data });
      }
    }

    const attend = await tx.attendMaster.findFirst({ where: { classId, attendDate } });
    const inserted = { classId, insertId: userId, insertDate: now };

    if (!attend) {
      await tx.attendMaster.create({
        data: {
          attendDate,
          ...inserted,
          attendDetail: { createMany: { data: entries.map((entry) => ({ ...entry, ...inserted })) } },
        },
      });
      return { pointMissing };
    }

    const { id } = attend;
    const updated = { updateId: userId, updateDate: now };
    await tx.attendMaster.update({ where: { id }, data: updated });

    // 학생마다 쿼리를 보내면 인원이 많은 반은 트랜잭션 제한 시간(5초)을 넘긴다. 묶어서 처리한다.
    const saved = await tx.attendDetail.findMany({ where: { id }, select: { memberId: true } });
    const exists = new Set(saved.map((d) => d.memberId));
    const groups = new Map<string, { attendYn: string; bigo: string; memberIds: number[] }>();
    for (const { memberId, attendYn, bigo } of entries.filter((e) => exists.has(e.memberId))) {
      const key = JSON.stringify([attendYn, bigo]);
      const group = groups.get(key) ?? { attendYn, bigo, memberIds: [] };
      group.memberIds.push(memberId);
      groups.set(key, group);
    }
    for (const { attendYn, bigo, memberIds } of groups.values()) {
      await tx.attendDetail.updateMany({
        where: { id, memberId: { in: memberIds } },
        data: { attendYn, bigo, classId, ...updated },
      });
    }
    const added = entries.filter((e) => !exists.has(e.memberId));
    if (added.length > 0) await tx.attendDetail.createMany({ data: added.map((e) => ({ id, ...e, ...inserted })) });
    return { pointMissing };
  });
}
