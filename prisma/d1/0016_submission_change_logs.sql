-- 수강생이 제출 정보를 고친 기록 (언제, 어떤 항목을, 무엇에서 무엇으로). 비밀값·파일은 값 없이 항목만 남긴다
CREATE TABLE IF NOT EXISTS "submission_change_logs" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL,
  "changes" TEXT NOT NULL CHECK ("changes" IS NULL OR json_valid("changes")),
  "createdAt" INTEGER NOT NULL DEFAULT (unixepoch('now') * 1000),
  FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "submission_change_logs_userId_createdAt_idx" ON "submission_change_logs" ("userId", "createdAt");
