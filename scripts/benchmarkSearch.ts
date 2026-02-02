import { PrismaClient } from "@prisma/client";
import { getEmbedding } from "../src/embedding";

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { toPgVector } from "../src/vector";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const prisma = new PrismaClient({
    adapter
});


async function run() {
    const query = "authentication token expired";
    const embedding = await getEmbedding(query);
    const vector = toPgVector(embedding);

    const start = Date.now();

    await prisma.$queryRawUnsafe(
        `
    SELECT id
    FROM "FailureLog"
    ORDER BY embedding <-> $1::vector
    LIMIT 5
    `,
        vector
    );

    console.log("Query time (ms):", Date.now() - start);
    await prisma.$disconnect();
}

run();
