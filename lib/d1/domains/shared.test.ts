import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { DataServiceError, type Database, type QueryResult, type SqlValue, type Statement } from "../database";
import { sharedOperation } from "./shared";

function setup(): { db: Database; sqlite: DatabaseSync } {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync("prisma/d1/0001_initial.sql", "utf8"));
  sqlite.exec(readFileSync("prisma/d1/0004_shared.sql", "utf8"));
  sqlite.exec(readFileSync("prisma/d1/0008_fanout_resume.sql", "utf8"));
  sqlite.exec(`INSERT INTO cohorts (id,name,교육시작일,교육요일,자료제출마감일,updatedAt)
    VALUES ('cohort','test',1,'목',2,1);
    INSERT INTO users (id,email,password,이름,연락처,cohortId,SMS수신동의,콘텐츠팁이메일수신,updatedAt)
    VALUES ('user-a','a@test.invalid','old','A','01000000001','cohort',1,1,1);`);
  function statement(sql: string, values: SqlValue[] = []): Statement {
    return {
      bind: (...next) => statement(sql, next),
      async first<T>() { return (sqlite.prepare(sql).get(...values) as T | undefined) ?? null; },
      async all<T>() {
        const result = sqlite.prepare(sql).all(...values) as T[];
        const changes = Number((sqlite.prepare("SELECT changes() AS changes").get() as { changes: number }).changes);
        return { results: result, success: true, meta: { changes } };
      },
    };
  }
  const db: Database = {
    prepare: statement,
    async batch<T>(statements: Statement[]): Promise<QueryResult<T>[]> {
      const results: QueryResult<T>[] = [];
      sqlite.exec("BEGIN");
      try {
        for (const item of statements) results.push(await item.all() as QueryResult<T>);
        sqlite.exec("COMMIT");
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
      return results;
    },
  };
  return { db, sqlite };
}

describe("shared D1 operations", () => {
  it("stores no temporary password and atomically enforces reset cooldown", async () => {
    const { db, sqlite } = setup();
    const first = await sharedOperation(db, "shared-domain/password-reset-start", {
      cleanPhone: "01000000001",
      formattedPhone: "010-0000-0001",
      hashedPassword: "hashed-value",
      now: 10_000,
    }) as { notificationId: string };
    const notification = sqlite.prepare("SELECT message, status FROM notifications WHERE id = ?").get(first.notificationId) as { message: string; status: string };
    expect(notification.message).not.toContain("hashed-value");
    expect(notification.status).toBe("전송중");
    await expect(sharedOperation(db, "password-reset-start", {
      cleanPhone: "01000000001",
      formattedPhone: "010-0000-0001",
      hashedPassword: "other-hash",
      now: 10_001,
    })).rejects.toMatchObject({ status: 429 });
  });

  it("keeps the first time the guide video was watched to the end", async () => {
    const { db, sqlite } = setup();
    await sharedOperation(db, "shared-domain/guide-video-watched", { userId: "user-a", now: 5_000 });
    await sharedOperation(db, "shared-domain/guide-video-watched", { userId: "user-a", now: 9_000 });
    const row = sqlite.prepare("SELECT guideVideoWatchedAt FROM users WHERE id = 'user-a'").get() as { guideVideoWatchedAt: number };
    expect(row.guideVideoWatchedAt).toBe(5_000);
  });

  it("sends a temporary password even when SMS consent is off", async () => {
    const { db, sqlite } = setup();
    sqlite.exec("UPDATE users SET SMS수신동의 = 0 WHERE id = 'user-a'");
    await expect(sharedOperation(db, "password-reset-start", {
      cleanPhone: "01000000001",
      formattedPhone: "010-0000-0001",
      hashedPassword: "hashed-value",
      now: 5_000_000,
    })).resolves.toMatchObject({ id: "user-a" });
  });

  it("allows the next password reset SMS only after three minutes", async () => {
    const { db } = setup();
    const input = { cleanPhone: "01000000001", formattedPhone: "010-0000-0001", hashedPassword: "hashed-value" };
    await sharedOperation(db, "password-reset-start", { ...input, now: 1_000_000 });
    await expect(sharedOperation(db, "password-reset-start", { ...input, now: 1_000_000 + 3 * 60_000 - 1 }))
      .rejects.toMatchObject({ status: 429 });
    await expect(sharedOperation(db, "password-reset-start", { ...input, now: 1_000_000 + 3 * 60_000 + 1 }))
      .resolves.toMatchObject({ id: "user-a" });
  });
});
