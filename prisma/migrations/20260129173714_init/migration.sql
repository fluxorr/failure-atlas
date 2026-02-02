-- CreateTable
CREATE TABLE "FailureLog" (
    "id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "commitHash" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FailureLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FailureLog_source_idx" ON "FailureLog"("source");

-- CreateIndex
CREATE INDEX "FailureLog_severity_idx" ON "FailureLog"("severity");

-- CreateIndex
CREATE INDEX "FailureLog_service_idx" ON "FailureLog"("service");

-- CreateIndex
CREATE INDEX "FailureLog_timestamp_idx" ON "FailureLog"("timestamp");
