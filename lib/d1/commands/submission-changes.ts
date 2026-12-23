import type { Database, SqlValue, Statement } from "../database";
import {
  decryptSubmissionSecrets,
  isSecretField,
} from "@/lib/security/submission-secrets";

/** 수강생이 고친 정보가 아니라 시스템이 바꾸는 값 */
const SYSTEM_FIELDS = new Set([
  "isComplete", "completedAt", "시안예정일", "submissionStatus",
  "progressPercentage", "lastAutoSaveAt", "autoSaveData",
  "MetaSetupRequestedAt",
]);

export type SubmissionChange = {
  field: string;
  before?: string;
  after?: string | null;
};

const filled = (value: unknown) =>
  value !== null && value !== undefined && value !== "";

/** 같은 비밀값도 저장할 때마다 암호문이 달라지므로 풀어서 비교한다 */
function plain(field: string, value: unknown, userId: string, key?: string) {
  if (!isSecretField(field) || !filled(value)) return value;
  try {
    return decryptSubmissionSecrets({ [field]: value }, userId, key)[field];
  } catch {
    return value;
  }
}

/** 이미 낸 값이 바뀐 항목만 고른다 (처음 입력은 제외, 비밀값·파일은 바꾼 사실만) */
export function submissionChanges(
  current: Record<string, unknown> | null | undefined,
  next: Record<string, unknown>,
  userId: string,
  key?: string,
): SubmissionChange[] {
  if (!current) return [];
  return Object.entries(next).flatMap(([field, value]) => {
    if (SYSTEM_FIELDS.has(field) || !filled(current[field])) return [];
    const before = plain(field, current[field], userId, key);
    const after = filled(value) ? plain(field, value, userId, key) : null;
    if (after !== null && String(before) === String(after)) return [];
    if (isSecretField(field) || field.endsWith("URL")) return [{ field }];
    return [
      { field, before: String(before), after: after === null ? null : String(after) },
    ];
  });
}

/** 저장 UPDATE 바로 뒤에 같은 batch 로 넣는다. UPDATE 가 막혀 바뀐 행이 없으면 기록도 남지 않는다 */
export function submissionChangeStatements(
  db: Database,
  input: {
    userId: string;
    current: Record<string, unknown> | null | undefined;
    next: Record<string, unknown>;
    now: number;
    key?: string;
  },
): Statement[] {
  const changes = submissionChanges(input.current, input.next, input.userId, input.key);
  if (!changes.length) return [];
  const values: SqlValue[] = [
    crypto.randomUUID(), input.userId, JSON.stringify(changes), input.now,
  ];
  return [
    db.prepare('INSERT INTO "submission_change_logs" ("id", "userId", "changes", "createdAt") SELECT ?, ?, ?, ? WHERE changes() > 0').bind(...values),
  ];
}

/** 최근 수정 기록 50건 */
export async function listSubmissionChanges(db: Database, userId: string) {
  const rows = await db
    .prepare('SELECT "id", "changes", "createdAt" FROM "submission_change_logs" WHERE "userId" = ? ORDER BY "createdAt" DESC LIMIT 50')
    .bind(userId)
    .all<{ id: string; changes: string; createdAt: number }>();
  return {
    items: rows.results.map((row) => ({
      id: row.id,
      createdAt: row.createdAt,
      changes: JSON.parse(row.changes) as SubmissionChange[],
    })),
  };
}
