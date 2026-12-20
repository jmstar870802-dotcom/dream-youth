// 앱 전체가 함께 쓰는 PrismaClient
import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForDb = globalThis as unknown as { db?: PrismaClient };

export const db =
  globalForDb.db ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

// 개발 중 hot reload에서 연결이 계속 늘지 않도록 하나만 둔다.
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
