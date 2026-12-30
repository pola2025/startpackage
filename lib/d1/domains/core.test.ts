import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Database, QueryResult, SqlValue, Statement } from "../database";
import { coreOperation } from "./core";

class SQLiteStatement implements Statement {
  constructor(readonly db: DatabaseSync, readonly sql: string, readonly values: SqlValue[] = []) {}
  bind(...values: SqlValue[]): Statement { return new SQLiteStatement(this.db, this.sql, values); }
  async first<T>(): Promise<T | null> { return (this.db.prepare(this.sql).get(...this.values) as T | undefined) ?? null; }
  async all<T>(): Promise<QueryResult<T>> { const results = this.db.prepare(this.sql).all(...this.values) as T[]; const changes = Number((this.db.prepare('SELECT changes() AS n').get() as { n: number }).n); return { results, success: true, meta: { changes } }; }
}

class SQLiteDatabase implements Database {
  constructor(readonly raw: DatabaseSync) {}
  failBatchAt: number | undefined;
  prepare(sql: string): Statement { return new SQLiteStatement(this.raw, sql); }
  async batch<T = Record<string, unknown>>(statements: Statement[]): Promise<QueryResult<T>[]> {
    this.raw.exec("BEGIN");
    try {
      const changes: number[] = [];
      for (const [index, statement] of statements.entries()) {
        if (this.failBatchAt === index) throw new Error("injected batch failure");
        const local = statement as SQLiteStatement;
        this.raw.prepare(local.sql).run(...local.values);
        changes.push(Number((this.raw.prepare('SELECT changes() AS n').get() as { n: number }).n));
      }
      this.raw.exec("COMMIT");
      return statements.map((_, index) => ({ results: [], success: true, meta: { changes: changes[index] } }));
    } catch (error) { this.raw.exec("ROLLBACK"); throw error; }
  }
}

function database(): SQLiteDatabase {
  const raw = new DatabaseSync(":memory:");
  raw.exec(readFileSync("prisma/d1/0001_initial.sql", "utf8"));
  raw.exec(readFileSync("prisma/d1/0009_design_thread_indexes.sql", "utf8"));
  raw.prepare('INSERT INTO "cohorts" ("id", "name", "교육시작일", "교육요일", "자료제출마감일", "updatedAt") VALUES (?, ?, ?, ?, ?, ?)').run("cohort-test", "테스트 기수", 0, "월", 0, 0);
  raw.prepare('INSERT INTO "users" ("id", "email", "password", "이름", "연락처", "cohortId", "updatedAt") VALUES (?, ?, ?, ?, ?, ?, ?)').run("user-test", "test@example.com", "hash", "홍길동", "01012345678", "cohort-test", 0);
  raw.prepare('INSERT INTO "submissions" ("id", "userId", "updatedAt") VALUES (?, ?, ?)').run("submission-test", "user-test", 0);
  return new SQLiteDatabase(raw);
}

function freshDatabase(): SQLiteDatabase {
  const db = database();
  db.raw.prepare('DELETE FROM "submissions" WHERE "userId" = ?').run("user-test");
  return db;
}

describe("coreOperation", () => {
  describe("수정 기록", () => {
    const encryptionKey = Buffer.alloc(32, 7).toString("base64");
    const save = (db: SQLiteDatabase, data: Record<string, unknown>, now: number) =>
      coreOperation(db, "submission-save", { userId: "user-test", data, now }, { encryptionKey });
    const list = async (db: SQLiteDatabase) =>
      ((await coreOperation(db, "submission-changes-list", { userId: "user-test" })) as { items: { createdAt: number; changes: unknown[] }[] }).items;

    it("처음 입력은 빼고, 바뀐 항목만 시각과 함께 최신순으로 남긴다", async () => {
      const db = database();
      await save(db, { 업종: "광고업", 주소: "서울" }, 100);
      await save(db, { 업종: "광고업" }, 200);
      expect(await list(db)).toEqual([]);
      await save(db, { 업종: "컨설팅업", 주소: "서울" }, 300);
      await save(db, { 주소: null }, 400);
      expect((await list(db)).map(({ createdAt, changes }) => ({ createdAt, changes }))).toEqual([
        { createdAt: 400, changes: [{ field: "주소", before: "서울", after: null }] },
        { createdAt: 300, changes: [{ field: "업종", before: "광고업", after: "컨설팅업" }] },
      ]);
    });

    it("비밀번호와 파일은 값 없이 바꾼 사실만 남기고, 같은 비밀번호 재저장은 기록하지 않는다", async () => {
      const db = database();
      await save(db, { 네이버클라우드PW: "old-pw", 사업자등록증URL: "https://example.com/a.png" }, 100);
      await save(db, { 네이버클라우드PW: "old-pw" }, 200);
      expect(await list(db)).toEqual([]);
      await save(db, { 네이버클라우드PW: "new-pw", 사업자등록증URL: "https://example.com/b.png" }, 300);
      expect((await list(db))[0].changes).toEqual([{ field: "네이버클라우드PW" }, { field: "사업자등록증URL" }]);
    });

    it("발주로 잠긴 배송지 수정이 거절되면 기록도 남지 않는다", async () => {
      const db = database();
      await save(db, { 인쇄물받을주소: "서울" }, 100);
      db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)').run("wf-lock", "user-test", "명함", "발주요청", 0);
      await expect(save(db, { 인쇄물받을주소: "부산" }, 200)).rejects.toMatchObject({ status: 409 });
      expect(await list(db)).toEqual([]);
    });

    it("목록 조회가 인덱스를 쓰고 증분 스키마가 초기 스키마와 같다", () => {
      const db = database();
      const plan = JSON.stringify(db.raw.prepare('EXPLAIN QUERY PLAN SELECT "id" FROM "submission_change_logs" WHERE "userId" = ? ORDER BY "createdAt" DESC LIMIT 50').all("u"));
      expect(plan).toContain("submission_change_logs_userId_createdAt_idx");
      expect(plan).not.toContain("TEMP B-TREE");
      const columns = (raw: DatabaseSync) => raw.prepare('PRAGMA table_info("submission_change_logs")').all();
      const incremental = new DatabaseSync(":memory:");
      incremental.exec(readFileSync("prisma/d1/0016_submission_change_logs.sql", "utf8"));
      expect(columns(incremental)).toEqual(columns(db.raw));
    });
  });

  it.each(["submission-save", "submission-update"] as const)("rejects retired styles on %s", async (operation) => {
    const db = freshDatabase();
    await expect(coreOperation(db, operation, {
      userId: "user-test", data: { 홈페이지스타일: "https://richway-biz.com/?old=1" },
    })).rejects.toMatchObject({ status: 400, message: "현재 선택할 수 없는 스타일입니다. 목록에서 다시 선택해 주세요." });
    expect(db.raw.prepare("SELECT COUNT(*) AS count FROM submissions").get()).toEqual({ count: 0 });
  });

  it("creates a missing submission before saving the first intake fields", async () => {
    const db = freshDatabase();
    const result = await coreOperation(db, "submission-save", { userId: "user-test", data: { 브랜드명: "첫 접수", 홈페이지스타일: "기본" }, now: 100 });

    expect((result as Record<string, unknown>).브랜드명).toBe("첫 접수");
    expect(db.raw.prepare('SELECT COUNT(*) AS count FROM submissions WHERE userId = ?').get("user-test")).toEqual({ count: 1 });
    expect(db.raw.prepare('SELECT type FROM workflows WHERE userId = ? ORDER BY type').all("user-test")).toEqual([
      { type: "로고" },
      { type: "홈페이지" },
    ]);
  });

  it("updates a missing submission without dropping the first fields", async () => {
    const db = freshDatabase();
    const result = await coreOperation(db, "submission-update", { userId: "user-test", data: { 브랜드명: "첫 자동저장" }, now: 200 }) as Record<string, unknown>;

    expect(result.브랜드명).toBe("첫 자동저장");
    expect(db.raw.prepare('SELECT 브랜드명, updatedAt FROM submissions WHERE userId = ?').get("user-test")).toEqual({ 브랜드명: "첫 자동저장", updatedAt: 200 });
  });

  it("keeps a concurrent first read safe when another writer creates the submission", async () => {
    const db = freshDatabase();
    const originalBatch = db.batch.bind(db);
    db.batch = async (statements) => {
      db.raw.prepare('INSERT INTO submissions (id, userId, createdAt, updatedAt) VALUES (?, ?, ?, ?)').run("racing-submission", "user-test", 50, 50);
      return originalBatch(statements);
    };

    const result = await coreOperation(db, "submission-get", { userId: "user-test" }) as Record<string, unknown>;
    expect(result.id).toBe("racing-submission");
    expect(db.raw.prepare('SELECT COUNT(*) AS count FROM submissions WHERE userId = ?').get("user-test")).toEqual({ count: 1 });
  });

  it("includes the shipping policy flag only in submission get responses", async () => {
    const db = database();
    db.raw.prepare('UPDATE cohorts SET 교육시작일 = ? WHERE id = ?').run(new Date("2026-08-13T00:00:00+09:00").getTime(), "cohort-test");
    const result = await coreOperation(db, "submission-get", { userId: "user-test" }) as Record<string, unknown>;
    expect(result._배송지필수).toBe(true);
    const saved = await coreOperation(db, "submission-save", { userId: "user-test", data: { 브랜드명: "테스트" }, now: 100 }) as Record<string, unknown>;
    expect(saved._배송지필수).toBeUndefined();
  });

  it("saves submission data and creates the gated workflows atomically", async () => {
    const db = database();
    const result = await coreOperation(db, "submission-save", { userId: "user-test", data: { 브랜드명: "테스트", 홈페이지스타일: "기본" }, now: 100 });
    expect((result as Record<string, unknown>).브랜드명).toBe("테스트");
    expect(db.raw.prepare('SELECT type, status FROM workflows WHERE userId = ? ORDER BY type').all("user-test")).toEqual([
      { type: "로고", status: "대기" },
      { type: "홈페이지", status: "제작 진행 중" },
    ]);
  });

  it("requests print workflows and marks the submission complete", async () => {
    const db = database();
    const result = await coreOperation(db, "request-print", { userId: "user-test", printTypes: ["명함", "명찰"], now: 100 });
    expect((result as { workflows: unknown[] }).workflows).toHaveLength(2);
    expect(db.raw.prepare('SELECT isComplete, completedAt FROM submissions WHERE userId = ?').get("user-test")).toEqual({ isComplete: 1, completedAt: 100 });
  });

  it("moves only waiting print items to 시안중 when the print request is sent", async () => {
    const db = database();
    db.raw.prepare('UPDATE submissions SET 브랜드명 = ?, 업종 = ?, 주소 = ?, 사업자등록증URL = ?, 프로필사진URL = ?, 명함시안 = ? WHERE userId = ?').run("브랜드", "업종", "주소", "https://example.com/biz.png", "https://example.com/me.png", "A", "user-test");
    const insert = db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)');
    insert.run("wf-card", "user-test", "명함", "발송완료", 0);
    insert.run("wf-badge", "user-test", "명찰", "발주대기", 0);
    insert.run("wf-envelope", "user-test", "대봉투", "대기", 0);

    const first = await coreOperation(db, "submission-save", { userId: "user-test", data: { isComplete: true }, now: 100 }) as { __d1Meta: { printRequested: boolean } };
    expect(first.__d1Meta.printRequested).toBe(true);
    expect(db.raw.prepare("SELECT type, status FROM workflows WHERE userId = ? AND type NOT IN ('로고', '홈페이지') ORDER BY type").all("user-test")).toEqual([
      { type: "대봉투", status: "시안중" },
      { type: "명찰", status: "발주대기" },
      { type: "명함", status: "발송완료" },
      { type: "자문계약서 내지", status: "시안중" },
      { type: "자문계약서 표지", status: "시안중" },
    ]);
    expect(db.raw.prepare('SELECT isComplete FROM submissions WHERE userId = ?').get("user-test")).toEqual({ isComplete: 1 });

    db.raw.prepare('UPDATE workflows SET status = ? WHERE id = ?').run("발주요청", "wf-envelope");
    const again = await coreOperation(db, "submission-save", { userId: "user-test", data: { isComplete: true }, now: 200 }) as { __d1Meta: { printRequested: boolean } };
    expect(again.__d1Meta.printRequested).toBe(false);
    expect(db.raw.prepare('SELECT status FROM workflows WHERE id = ?').get("wf-envelope")).toEqual({ status: "발주요청" });
  });

  it("does not reopen print items that are already in progress", async () => {
    const db = database();
    db.raw.prepare('UPDATE submissions SET 브랜드명 = ?, 업종 = ?, 주소 = ?, 사업자등록증URL = ?, 프로필사진URL = ?, 명함시안 = ? WHERE userId = ?').run("브랜드", "업종", "주소", "https://example.com/biz.png", "https://example.com/me.png", "A", "user-test");
    const insert = db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)');
    for (const type of ["명함", "명찰", "대봉투", "자문계약서 표지", "자문계약서 내지"]) insert.run(`wf-${type}`, "user-test", type, "발송완료", 0);

    const result = await coreOperation(db, "submission-save", { userId: "user-test", data: { isComplete: true }, now: 100 }) as { __d1Meta: { printRequested: boolean } };
    expect(result.__d1Meta.printRequested).toBe(false);
    expect(db.raw.prepare("SELECT DISTINCT status FROM workflows WHERE userId = ? AND type NOT IN ('로고', '홈페이지')").all("user-test")).toEqual([{ status: "발송완료" }]);
    expect(db.raw.prepare('SELECT isComplete, 시안예정일 FROM submissions WHERE userId = ?').get("user-test")).toEqual({ isComplete: 1, 시안예정일: null });

    const printed = await coreOperation(db, "request-print", { userId: "user-test", printTypes: ["명함", "명찰"], now: 200 }) as { printRequested: boolean };
    expect(printed.printRequested).toBe(false);
    expect(db.raw.prepare("SELECT DISTINCT status FROM workflows WHERE userId = ? AND type NOT IN ('로고', '홈페이지')").all("user-test")).toEqual([{ status: "발송완료" }]);
  });

  it("keeps design messages and thread state in one write batch", async () => {
    const db = database();
    db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)').run("workflow-test", "user-test", "로고", "시안중", 0);
    const thread = await coreOperation(db, "design-thread-create", { workflowId: "workflow-test" }) as { id: string };
    const result = await coreOperation(db, "design-thread-message", { userId: "user-test", actorType: "admin", authorName: "관리자", threadId: thread.id, messageType: "design_upload", content: "시안", designUrl: "https://example.com/design.pdf" }) as { thread: { currentVersion: number } };
    expect(result.thread.currentVersion).toBe(1);
    expect(db.raw.prepare('SELECT COUNT(*) AS count FROM design_history WHERE workflowId = ?').get("workflow-test")).toEqual({ count: 1 });
  });

  it("keeps the thread status when a plain message is posted", async () => {
    const db = database();
    db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)').run("workflow-test", "user-test", "로고", "최종확정", 0);
    const thread = await coreOperation(db, "design-thread-create", { workflowId: "workflow-test" }) as { id: string };
    db.raw.prepare('UPDATE "design_threads" SET "status" = ? WHERE "id" = ?').run("confirmed", thread.id);
    const fromUser = await coreOperation(db, "design-thread-message", { userId: "user-test", threadId: thread.id, messageType: "message", content: "감사합니다" }) as { thread: { status: string } };
    expect(fromUser.thread.status).toBe("confirmed");
    const fromAdmin = await coreOperation(db, "design-thread-message", { userId: "admin-test", actorType: "admin", threadId: thread.id, messageType: "message", content: "최종 파일 올려드릴게요" }) as { thread: { status: string } };
    expect(fromAdmin.thread.status).toBe("confirmed");
    const revision = await coreOperation(db, "design-thread-message", { userId: "user-test", threadId: thread.id, messageType: "revision_request", content: "수정" }) as { thread: { status: string } };
    expect(revision.thread.status).toBe("revision_requested");
  });

  it("enforces workflow order, feedback, save, and modal ownership rules", async () => {
    const db = database();
    db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)').run("workflow-test", "user-test", "명함", "발주대기", 0);
    const orderAgreements = ["표기정보확인", "수정불가", "재제작비용부담", "인쇄색상차이확인"];
    const ordered = await coreOperation(db, "workflow-order", { userId: "user-test", workflowId: "workflow-test", agreements: orderAgreements, now: 100 });
    expect((ordered as { status: string }).status).toBe("발주요청");
    expect(ordered).toMatchObject({ __d1Meta: { allOrdersRequested: true, user: { 이름: "홍길동", cohortName: "테스트 기수" } } });
    expect(db.raw.prepare('SELECT 확정배송지, 확정수령인, 확정수령연락처, 확정동의항목 FROM workflows WHERE id = ?').get("workflow-test")).toEqual({ 확정배송지: null, 확정수령인: null, 확정수령연락처: null, 확정동의항목: JSON.stringify(orderAgreements) });
    const feedback = await coreOperation(db, "workflow-feedback", { userId: "user-test", workflowId: "workflow-test", feedback: "수정 요청", now: 200 });
    expect((feedback as { 수정횟수: number }).수정횟수).toBe(1);
    const saved = await coreOperation(db, "workflow-save", { userId: "user-test", workflowId: "workflow-test", workflowData: { brandName: "브랜드" }, isDraft: true, now: 300 });
    expect((saved as { workflow: { isDraft: boolean } }).workflow.isDraft).toBe(true);
    const dismissed = await coreOperation(db, "workflow-dismiss", { userId: "user-test", workflowId: "workflow-test", now: 400 });
    expect((dismissed as { expiresAt: number }).expiresAt).toBe(400 + 24 * 60 * 60 * 1000);
  });

  it("returns bounded user design thread pages and cursor-compatible detail history", async () => {
    const db = database();
    db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)').run("workflow-test", "user-test", "로고", "시안중", 100);
    db.raw.prepare('INSERT INTO "design_threads" ("id", "workflowId", "status", "currentVersion", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?, ?)').run("thread-test", "workflow-test", "pending", 1, 100, 100);
    db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)').run("workflow-older", "user-test", "명함", "시안중", 99);
    db.raw.prepare('INSERT INTO "design_threads" ("id", "workflowId", "status", "currentVersion", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?, ?)').run("thread-older", "workflow-older", "pending", 1, 99, 99);
    for (let index = 0; index < 3; index += 1) {
      db.raw.prepare('INSERT INTO "design_thread_messages" ("id", "threadId", "authorId", "authorType", "authorName", "messageType", "content", "attachments", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(`message-${index}`, "thread-test", "user-test", "admin", "관리자", "message", `메시지 ${index}`, "[]", 100 + index);
    }
    const list = await coreOperation(db, "design-threads-list", { userId: "user-test", pageSize: 1, cursorSecret: "0123456789abcdef0123456789abcdef" }) as { threads: Array<Record<string, unknown>>; nextCursor?: string };
    expect(list.threads).toHaveLength(1);
    expect(list.threads[0]).toMatchObject({ workflow: { user: { id: "user-test" } }, lastMessage: { id: "message-2" } });
    expect(list.nextCursor).toBeTruthy();
    const detail = await coreOperation(db, "design-thread-get", { userId: "user-test", threadId: "thread-test", pageSize: 1, cursorSecret: "0123456789abcdef0123456789abcdef" }) as { workflow: { type: string; user: { id: string } }; messages: Array<{ id: string }>; messagesNextCursor?: string };
    expect(detail.workflow).toMatchObject({ type: "로고", user: { id: "user-test" } });
    expect(detail.messages[0]?.id).toBe("message-2");
    expect(detail.messagesNextCursor).toBeTruthy();
    expect(db.raw.prepare('SELECT "unreadByUser" FROM "design_thread_counters" WHERE "threadId" = ?').get("thread-test")).toEqual({ unreadByUser: 2 });
  });

  it("locks shipping fields after a print order while allowing the same values", async () => {
    const db = database();
    db.raw.prepare('UPDATE submissions SET 인쇄물받을주소 = ?, 받는분이름 = ?, 수령연락처 = ?, 우편번호 = ? WHERE userId = ?')
      .run("서울시 중구 세종대로 1", "홍길동", "010-1234-5678", "04524", "user-test");
    db.raw.prepare('INSERT INTO workflows (id, userId, type, status, updatedAt) VALUES (?, ?, ?, ?, ?)')
      .run("ordered-print", "user-test", "명함", "발주요청", 0);

    await expect(coreOperation(db, "submission-save", {
      userId: "user-test",
      data: { 인쇄물받을주소: "서울시 중구 세종대로 2" },
      now: 100,
    })).rejects.toMatchObject({ status: 409 });
    await expect(coreOperation(db, "submission-update", {
      userId: "user-test",
      data: { 인쇄물받을주소: "서울시 중구 세종대로 1", 받는분이름: "홍길동" },
      now: 200,
    })).resolves.toBeTruthy();
  });

  it("rejects a stale approval without writing its workflow log", async () => {
    const db = database();
    db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "updatedAt") VALUES (?, ?, ?, ?, ?)').run("approve-race", "user-test", "로고", "시안컨펌요청", 0);
    const originalBatch = db.batch.bind(db);
    db.batch = async (statements) => {
      db.raw.prepare('UPDATE "workflows" SET "status" = ? WHERE "id" = ?').run("최종확정", "approve-race");
      return originalBatch(statements);
    };

    await expect(coreOperation(db, "workflow-approve", {
      userId: "user-test",
      workflowId: "approve-race",
      agreements: ["표기정보확인", "수정불가", "재제작비용부담"],
      now: 500,
    })).rejects.toMatchObject({ status: 409 });
    expect(db.raw.prepare('SELECT status FROM workflows WHERE id = ?').get("approve-race")).toEqual({ status: "최종확정" });
    expect(db.raw.prepare('SELECT COUNT(*) AS count FROM workflow_logs WHERE workflowId = ?').get("approve-race")).toEqual({ count: 0 });
  });

  it("rejects a stale feedback without creating communication records", async () => {
    const db = database();
    db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "수정횟수", "updatedAt") VALUES (?, ?, ?, ?, ?, ?)').run("feedback-race", "user-test", "로고", "시안중", 0, 0);
    const originalBatch = db.batch.bind(db);
    db.batch = async (statements) => {
      db.raw.prepare('UPDATE "workflows" SET "수정횟수" = ?, "feedbackDate" = ?, "updatedAt" = ? WHERE "id" = ?').run(1, 499, 499, "feedback-race");
      return originalBatch(statements);
    };

    await expect(coreOperation(db, "workflow-feedback", {
      userId: "user-test",
      workflowId: "feedback-race",
      feedback: "동시 수정 요청",
      now: 500,
    })).rejects.toMatchObject({ status: 409 });
    expect(db.raw.prepare('SELECT 수정횟수, feedbackDate FROM workflows WHERE id = ?').get("feedback-race")).toEqual({ 수정횟수: 1, feedbackDate: 499 });
    expect(db.raw.prepare('SELECT COUNT(*) AS count FROM communication_threads WHERE userId = ?').get("user-test")).toEqual({ count: 0 });
    expect(db.raw.prepare('SELECT COUNT(*) AS count FROM communication_messages WHERE authorId = ?').get("user-test")).toEqual({ count: 0 });
  });

  it("rolls back feedback and dependent communication writes as one batch", async () => {
    const db = database();
    db.raw.prepare('INSERT INTO "workflows" ("id", "userId", "type", "status", "수정횟수", "updatedAt") VALUES (?, ?, ?, ?, ?, ?)').run("feedback-rollback", "user-test", "로고", "시안중", 0, 0);
    db.failBatchAt = 1;

    await expect(coreOperation(db, "workflow-feedback", {
      userId: "user-test",
      workflowId: "feedback-rollback",
      feedback: "롤백 확인",
      now: 600,
    })).rejects.toThrow("injected batch failure");
    expect(db.raw.prepare('SELECT 수정횟수, feedbackDate, updatedAt FROM workflows WHERE id = ?').get("feedback-rollback")).toEqual({ 수정횟수: 0, feedbackDate: null, updatedAt: 0 });
    expect(db.raw.prepare('SELECT COUNT(*) AS count FROM communication_threads WHERE userId = ?').get("user-test")).toEqual({ count: 0 });
    expect(db.raw.prepare('SELECT COUNT(*) AS count FROM communication_messages WHERE authorId = ?').get("user-test")).toEqual({ count: 0 });
  });
});
