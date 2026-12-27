// 저장·삭제 action과 페이지 조회의 공통 처리를 담는 서버 전용 함수
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAdmin } from "@/lib/member";

export interface ActionResult {
  status: boolean;
  error: string;
}

export const fail = (error: string): ActionResult => ({ status: false, error });

// "."과 ".."은 URL 경로에서 사라지므로 코드로 쓸 수 없다.
export function validate(code: string, name: string) {
  if (!code || !name) return "코드와 이름을 모두 입력하세요.";
  if (code === "." || code === "..") return "사용할 수 없는 코드입니다.";
  return "";
}

// DB 오류 원문에는 접속 주소가 섞일 수 있어 로그에만 남긴다.
export function loadError(message: string, err: unknown) {
  console.error(err);
  return message;
}

// 관리자(mngrSe = ADMIN)만 실행할 수 있는 action. 화면 숨김만으로는 우회할 수 있어 서버에서도 막는다.
export async function runAdminAction(
  pagePath: string,
  task: (userId: string) => Promise<unknown>,
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (session?.user && !isAdmin(session.user.mngrSe)) return fail("관리자만 사용할 수 있습니다.");
  return runAction(pagePath, task);
}

export async function runAction(
  pagePath: string,
  task: (userId: string) => Promise<unknown>,
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.userId;
  if (!userId) {
    return fail("로그인 정보가 없습니다. 다시 로그인해 주세요.");
  }

  try {
    await task(userId);
  } catch (err) {
    console.error(err);
    const code = (err as { code?: string }).code;
    if (code === "P2002") return fail("이미 등록된 코드입니다.");
    const reason = code === "P2025" ? "대상을 찾을 수 없습니다." : "서버 오류가 발생했습니다.";
    return fail(`처리에 실패했습니다 : ${reason}`);
  }

  revalidatePath(pagePath);
  return { status: true, error: "" };
}
