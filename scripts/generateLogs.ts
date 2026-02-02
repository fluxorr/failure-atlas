import { PrismaClient } from "@prisma/client";

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const prisma = new PrismaClient({
    adapter
});

const failurePatterns = [
    {
        source: "auth",
        service: "auth-service",
        severity: "error",
        messages: [
            "JWT expired for user",
            "Token signature mismatch",
            "Auth middleware rejected request",
        ],
        commitHash: "auth-fix-123",
    },
    {
        source: "db",
        service: "user-db",
        severity: "error",
        messages: [
            "Database connection timeout",
            "Connection pool exhausted",
            "Query took too long to respond",
        ],
        commitHash: "db-change-456",
    },
    {
        source: "api",
        service: "api-gateway",
        severity: "warning",
        messages: [
            "Slow response detected",
            "Upstream service latency high",
        ],
        commitHash: null,
    },
];



async function generate() {
    for (let i = 0; i < 300; i++) {
        const pattern =
            failurePatterns[Math.floor(Math.random() * failurePatterns.length)];

        const message =
            pattern.messages[
            Math.floor(Math.random() * pattern.messages.length)
            ];

        const randomPastTime =
            Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000);

        await prisma.failureLog.create({
            data: {
                message,
                source: pattern.source,
                severity: pattern.severity,
                service: pattern.service,
                commitHash: pattern.commitHash,
                timestamp: new Date(randomPastTime),
            },
        });
    }

    console.log("Logs generated");
    await prisma.$disconnect();
}

generate();
