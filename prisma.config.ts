// prisma generate 전용 설정. 접속 정보를 두지 않아 db push와 migrate는 실행되지 않는다.
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
});
