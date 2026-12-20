import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "목포 꿈의 교회-로그인",
  description: "셀 모임 관리",
};

export default function SignIn() {
  return <SignInForm />;
}
