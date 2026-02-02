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
    const logs = await prisma.$queryRaw<
        { id: string; message: string }[]
    >`
            SELECT id, message
            FROM "FailureLog"
            WHERE embedding IS NULL
            LIMIT 50
            `;



    for (const log of logs) {
        const embedding = await getEmbedding(log.message);

        const vector = toPgVector(embedding);

        await prisma.$executeRawUnsafe(
            `
            UPDATE "FailureLog"
            SET embedding = $1::vector
            WHERE id = $2
            `,
            vector,
            log.id
        );
    }

    console.log("Embeddings added");
    await prisma.$disconnect();
}

run();
