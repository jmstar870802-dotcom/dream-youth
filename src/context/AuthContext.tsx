"use client";

import { SessionProvider } from "next-auth/react";
import SessionWatcher from "@/components/auth/SessionWatcher";

export default function AuthContext({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SessionWatcher />
      {children}
    </SessionProvider>
  );
}