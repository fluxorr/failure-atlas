import { PrismaClient } from "@prisma/client";
import { getEmbedding } from "../src/embedding";
import { toPgVector } from "../src/vector";

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const prisma = new PrismaClient({
    adapter
});


async function search() {
    const query = "token expired authentication error";
    const embedding = await getEmbedding(query);
    const vector = toPgVector(embedding);

    const results = await prisma.$queryRawUnsafe<
        { message: string; service: string; severity: string }[]
    >(
        `
  SELECT message, service, severity
  FROM "FailureLog"
  WHERE embedding IS NOT NULL
  ORDER BY embedding <-> $1::vector
  LIMIT 5
  `,
        vector
    );
    console.log(results);
    await prisma.$disconnect();
}

search();
