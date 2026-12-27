// 선생님관리와 학생관리의 구분값과 화면 항목 정의
import { UserData } from "@/types/types";

export type MemberRole = "T" | "S";
// 코드관리·반코드관리처럼 관리자만 쓰는 기능의 회원 구분 값
export const isAdmin = (mngrSe?: string | null) => mngrSe === "ADMIN";
export type Member = Omit<UserData, "password">;
export type MemberFieldKey =
  | "userName" | "gender" | "birthday" | "school" | "grade" | "class" | "teacher"
  | "phone" | "parentsPhone" | "address" | "leader" | "registrDate" | "useYn";

export interface Option {
  value: string;
  label: string;
  classId?: string | null; // 선생님이 맡은 반
}

export interface MemberField {
  key: MemberFieldKey;
  label: string;
  type: "text" | "date" | "dateText" | "select" | "search" | "phone" | "classTeachers";
  width?: "third" | "full"; // 팝업에서 차지하는 너비. 없으면 절반.
  required?: boolean; // 비우면 저장할 수 없다. dateText에만 적용한다.
}

export const ROLE_PATH: Record<MemberRole, string> = { T: "/teacher", S: "/student" };

// 숫자만 남겨 000-0000-0000 형식으로 만든다.
export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)].filter(Boolean).join("-");
}

// 숫자만 남겨 YYYY-MM-DD 형식으로 만든다.
export function formatDateText(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)].filter(Boolean).join("-");
}

// 비어 있거나 실제로 있는 YYYY-MM-DD 날짜인지 확인한다. (1990-02-31 같은 값은 거른다.)
export function isValidDate(value: string) {
  if (value === "") return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// 선생님은 학생이 고른 반을 맡은 사람들이다. 이름은 "홍길동, 임꺽정", 저장 값은 id를 쉼표로 잇는다.
export function classTeachers(teachers: Option[], classId: string | null) {
  const list = classId ? teachers.filter((t) => t.classId === classId) : [];
  return {
    names: list.map((t) => t.label).join(", "),
    ids: list.map((t) => t.value).join(","),
  };
}

export const USE_OPTIONS: Option[] = [
  { value: "Y", label: "사용" },
  { value: "N", label: "미사용" },
];

export const GENDER_OPTIONS: Option[] = [
  { value: "M", label: "남" },
  { value: "F", label: "여" },
];

export const MEMBER_FIELDS: Record<MemberRole, MemberField[]> = {
  T: [
    { key: "userName", label: "성명", type: "text" },
    { key: "phone", label: "연락처", type: "phone" },
    { key: "class", label: "반", type: "search" },
    { key: "birthday", label: "생년월일", type: "dateText" },
    { key: "useYn", label: "사용구분", type: "select" },
  ],
  S: [
    { key: "userName", label: "성명", type: "text", width: "third" },
    { key: "gender", label: "성별", type: "select", width: "third" },
    { key: "birthday", label: "생년월일", type: "dateText", width: "third" },
    { key: "school", label: "학교", type: "search" },
    { key: "grade", label: "학년", type: "select" },
    { key: "class", label: "반", type: "search" },
    { key: "teacher", label: "선생님", type: "classTeachers" },
    { key: "phone", label: "학생연락처", type: "phone" },
    { key: "parentsPhone", label: "부모연락처", type: "phone" },
    { key: "address", label: "주소", type: "text", width: "full" },
    { key: "leader", label: "인도자", type: "text" },
    { key: "registrDate", label: "등록일", type: "dateText", required: true },
  ],
};

// 학생관리 검색. 빈 조건은 거르지 않는다.
export function filterStudents<T extends { userName: string; school: string | null; class: string | null }>(
  students: T[],
  { school, classId, name }: { school: string; classId: string; name: string },
) {
  const normalize = (text: string) => text.replace(/\s/g, "").toLowerCase();
  return students.filter(
    (m) =>
      (!school || m.school === school) &&
      (!classId || m.class === classId) &&
      normalize(m.userName).includes(normalize(name)),
  );
}
