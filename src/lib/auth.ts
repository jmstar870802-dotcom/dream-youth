import { NextAuthOptions, User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { SESSION_MAX_AGE } from "./session";
import { login } from "@/server/member";

export const authOptions: NextAuthOptions = {
     providers: [
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          userId: { label: "userId", type: "text" },
          password: { label: "password", type: "password" },

        },
        async authorize(credentials) {

          let member;
          try {
            member = await login(credentials?.userId ?? "", credentials?.password ?? "");
          } catch (err) {
            console.error(err);
            throw new Error("로그인 처리 중 오류가 발생했습니다.");
          }
          if (!member) {
            throw new Error("서버 응답 에러: 멤버가 존재하지 않습니다.");
          }
          
          return member as unknown as User;
        }
      })
    ],
  
    secret: process.env.NEXTAUTH_SECRET,
    
    session: {
      strategy: "jwt", 
      maxAge: SESSION_MAX_AGE, // 120분 비활동 시 만료. 활동 시 갱신은 SessionWatcher에서 처리
    },

    cookies: {
        sessionToken: {
        name: `next-auth.session-token`,
        options: {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            secure: process.env.NODE_ENV === "production",
            // session.maxAge가 쿠키 max-age를 강제 설정하므로 여기서 제외해도 영구 쿠키가 됨
        },
        },
    },

    callbacks: {
      async jwt({ token, user }) {
        if (user) {
          token.id = user.id;
          token.userId = (user as any).userId;
          token.userName =  (user as any).userName;
          token.birthday = (user as any).birthday;
          token.mngrSe = (user as any).mngrSe;
        }
  
        return token;
      },
      async session({ session, token }) {
  
        if (session.user) {
          (session.user as any).id = token.id as string;
          (session.user as any).userId = token.userId as string;
          (session.user as any).userName = token.userName as string;
          (session.user as any).birthday = token.birthday as string;
          (session.user as any).mngrSe = token.mngrSe as string;
        }
        return session;
      },
    },
};