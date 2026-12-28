// 왼쪽 메뉴 맨 위에 펼쳐 놓는 항목과 아이콘
import {
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardCheck,
  Coins,
  LucideIcon,
  Ticket,
  UserCog,
  UserPlus,
  Users,
} from "lucide-react";

export const mainMenu: { name: string; path: string; icon: LucideIcon; adminOnly?: boolean }[] = [
  { name: "출석체크", path: "/attend", icon: ClipboardCheck },
  { name: "학생관리", path: "/student", icon: Users },
  { name: "새친구관리", path: "/newcomer", icon: UserPlus },
  { name: "달란트관리", path: "/point", icon: Coins },
  { name: "출석쿠폰", path: "/coupon", icon: Ticket },
  { name: "출석통계", path: "/attend-status", icon: ChartNoAxesCombined },
  { name: "행사일정", path: "/event", icon: CalendarDays },
  { name: "선생님관리", path: "/teacher", icon: UserCog, adminOnly: true },
];
