import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

// Prisma 7 no longer reads .env by itself.
dotenv.config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL },
});
