import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// This module is evaluated during app.ts imports, before its dotenv.config() call runs.
dotenv.config({ path: ".env", quiet: true });
const adapter = () => {
  const connectionString = process.env.DATABASE_URL;
  // `connection_limit` was read by the Prisma 6 engine; node-postgres ignores it and defaults to 10.
  const limit = connectionString ? Number(new URL(connectionString).searchParams.get("connection_limit")) : 0;
  return new PrismaPg({ connectionString, ...(limit > 0 ? { max: limit } : {}) });
};

let prisma: PrismaClient;

if (process.env.NODE_ENV === "production") {
  prisma = new PrismaClient({ adapter: adapter() });
} else {
  const globalWithPrisma = global as typeof globalThis & {
    prisma: PrismaClient;
  };
  if (!globalWithPrisma.prisma) {
    globalWithPrisma.prisma = new PrismaClient({
      adapter: adapter(),
      log: [
        {
          emit: "event",
          level: "query",
        },
      ],
    });
    // globalWithPrisma.prisma.$on('query', (e) => {
    //   console.log(formatSQLQueryWithParams(e));
    // });
    // function formatSQLQueryWithParams(queryOutput: any) {
    //   const { query, params } = queryOutput;

    //   let formattedParams = JSON.parse(params);
    //   let finalQuery = query;

    //   for (let i = 0; i < formattedParams.length; i++) {
    //     finalQuery = finalQuery.replace(`$${i + 1}`, `'${formattedParams[i]}'`);
    //   }

    //   return finalQuery;
    // }
  }
  prisma = globalWithPrisma.prisma;
}

export default prisma;
