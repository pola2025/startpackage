import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const slack = vi.hoisted(() => ({
  postMessage: vi.fn(),
  uploadV2: vi.fn(),
  create: vi.fn(),
  list: vi.fn(),
  info: vi.fn(),
}));
const telegram = vi.hoisted(() => ({ sendTelegramMessage: vi.fn() }));

vi.mock("@slack/web-api", () => ({
  WebClient: class {
    chat = { postMessage: slack.postMessage };
    files = { uploadV2: slack.uploadV2 };
    conversations = {
      create: slack.create,
      list: slack.list,
      info: slack.info,
      invite: vi.fn(),
    };
    users = { lookupByEmail: vi.fn() };
  },
}));
vi.mock("@/lib/notification/telegramClient", () => telegram);

import {
  alertRecordsFailure,
  isSlackChannelId,
  mirrorToRecords,
  nativeChannelHandle,
  resetRecordsAlertCooldown,
} from "./mirror";
import {
  createSlackChannel,
  postMessage,
  uploadSensitiveFileToSlack,
} from "@/lib/notification/slackClient";

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("slack delivery switch (SLACK_DELIVERY_ENABLED)", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
    process.env.SLACK_BOT_TOKEN = "xoxb-test";
    process.env.RECORDS_INBOX_URL = "https://inbox.test";
    process.env.RECORDS_INBOX_TOKEN = "rib_test";
    delete process.env.SLACK_DELIVERY_ENABLED;
    fetchMock.mockResolvedValue(
      jsonResponse(202, { id: "m1", duplicate: false }),
    );
    slack.postMessage.mockResolvedValue({
      ok: true,
      ts: "1764650000.123456",
      channel: "C0123ABCDEF",
    });
    slack.uploadV2.mockResolvedValue({ ok: true });
    telegram.sendTelegramMessage.mockResolvedValue(true);
    resetRecordsAlertCooldown();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    delete process.env.SLACK_DELIVERY_ENABLED;
    delete process.env.RECORDS_INBOX_URL;
    delete process.env.RECORDS_INBOX_TOKEN;
  });

  const messageCalls = () =>
    fetchMock.mock.calls
      .filter(([url]) => String(url).endsWith("/v1/messages"))
      .map(([, init]) => JSON.parse(String(init.body)));

  it("keeps sending to Slack and the inbox when the switch is unset (default on)", async () => {
    await postMessage({ channelId: "C0123ABCDEF", text: "안녕", kind: "알림" });
    expect(slack.postMessage).toHaveBeenCalledTimes(1);
    const [body] = messageCalls();
    expect(body.sourceId).toBe("slack:C0123ABCDEF:1764650000.123456");
  });

  it.each(["0", "false", "OFF", " no "])(
    "off(%s): skips Slack and keeps the stored slack: project key",
    async (value) => {
      process.env.SLACK_DELIVERY_ENABLED = value;
      expect(
        await postMessage({ channelId: "C0123ABCDEF", text: "안녕" }),
      ).toBe(true);
      expect(slack.postMessage).not.toHaveBeenCalled();
      const [body] = messageCalls();
      expect(body.project.key).toBe("slack:C0123ABCDEF");
      expect(body.sourceId).toMatch(/^startpackage:[0-9a-f]{16}:/);
    },
  );

  it("off: creates a native project with the Korean title and a stable handle", async () => {
    process.env.SLACK_DELIVERY_ENABLED = "0";
    const params = {
      cohortName: "29기",
      userName: "김도윤",
      brandName: "도윤스튜디오",
      userEmail: "Kim@example.com",
      userPhone: "01012345678",
    };
    const first = await createSlackChannel(params);
    const second = await createSlackChannel({
      ...params,
      userEmail: "kim@example.com",
    });
    expect(first).toBe(second);
    expect(first).toMatch(/^startpackage:[0-9a-f]{16}$/);
    expect(isSlackChannelId(first!)).toBe(false);
    expect(slack.create).not.toHaveBeenCalled();
    expect(slack.list).not.toHaveBeenCalled();
    const [a, b] = messageCalls();
    expect(a.project).toEqual({
      key: first,
      title: "29기 · 김도윤 · 도윤스튜디오",
      group: "startpackage",
    });
    expect(a.kind).toBe("프로젝트 시작");
    // 같은 대상의 시작 글은 이벤트 ID가 고정이라 sourceId가 같다.
    expect(b.sourceId).toBe(a.sourceId);
  });

  it("off: a message to a native handle uses the handle as key and title placeholder", async () => {
    process.env.SLACK_DELIVERY_ENABLED = "0";
    const handle = nativeChannelHandle("unknown@example.com");
    await postMessage({
      channelId: handle,
      text: "상태 변경",
      eventId: "wf-1",
    });
    const [body] = messageCalls();
    expect(body.project.key).toBe(handle);
    // 제목은 key 자리표시자: 수신함이 이미 정한 한글 제목을 덮어쓰지 않는다.
    expect(body.project.title).toBe(handle);
  });

  it("falls back to inbox-only for native handles even when Slack is on (rollback safe)", async () => {
    const handle = nativeChannelHandle("kim@example.com");
    await postMessage({ channelId: handle, text: "상태 변경" });
    expect(slack.postMessage).not.toHaveBeenCalled();
    expect(messageCalls()).toHaveLength(1);
  });

  it("off: file upload goes to the inbox only and the same bytes give the same sourceId", async () => {
    process.env.SLACK_DELIVERY_ENABLED = "0";
    fetchMock.mockImplementation(async (url: string) =>
      String(url).endsWith("/v1/files")
        ? jsonResponse(201, { fileId: "f_1", size: 3 })
        : jsonResponse(202, { id: "m1", duplicate: false }),
    );
    const buffer = Buffer.from("abc");
    for (const name of ["a_1.png", "a_2.png"]) {
      await uploadSensitiveFileToSlack({
        channelId: "C0123ABCDEF",
        buffer,
        fileName: name,
        title: "사업자등록증",
      });
    }
    expect(slack.uploadV2).not.toHaveBeenCalled();
    const [a, b] = messageCalls();
    expect(a.fileIds).toEqual(["f_1"]);
    expect(b.sourceId).toBe(a.sourceId);
  });

  it("off: retries 5xx with the same sourceId, then succeeds", async () => {
    process.env.SLACK_DELIVERY_ENABLED = "0";
    fetchMock
      .mockResolvedValueOnce(jsonResponse(503, { error: "down" }))
      .mockResolvedValueOnce(jsonResponse(503, { error: "down" }))
      .mockResolvedValueOnce(jsonResponse(202, { id: "m1", duplicate: false }));
    const sleep = vi.fn().mockResolvedValue(undefined);
    const ok = await mirrorToRecords(
      {
        group: "startpackage",
        channelId: "C0123ABCDEF",
        projectTitle: "t",
        kind: "알림",
        title: "제목",
        text: "본문",
      },
      { sleep, now: 1_700_000_000_000 },
    );
    expect(ok).toBe(true);
    const ids = messageCalls().map((b) => b.sourceId);
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(1);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(telegram.sendTelegramMessage).not.toHaveBeenCalled();
  });

  it("off: sends a Telegram alert with the name tag after the last failure", async () => {
    process.env.SLACK_DELIVERY_ENABLED = "0";
    fetchMock.mockResolvedValue(jsonResponse(503, { error: "down" }));
    const ok = await mirrorToRecords(
      {
        group: "startpackage",
        channelId: "C0123ABCDEF",
        projectTitle: "t",
        kind: "알림",
        title: "제목",
        text: "비밀 본문",
      },
      { sleep: async () => {} },
    );
    expect(ok).toBe(false);
    expect(messageCalls()).toHaveLength(3);
    expect(telegram.sendTelegramMessage).toHaveBeenCalledTimes(1);
    const text = telegram.sendTelegramMessage.mock.calls[0][0] as string;
    expect(text.startsWith("[startpackage/records-mirror]")).toBe(true);
    expect(text).toContain("message 503");
    expect(text).not.toContain("비밀 본문");
  });

  it("off: does not retry a 4xx rejection but still alerts", async () => {
    process.env.SLACK_DELIVERY_ENABLED = "0";
    fetchMock.mockResolvedValue(
      jsonResponse(403, { error: "forbidden_group" }),
    );
    await mirrorToRecords(
      {
        group: "startpackage",
        channelId: "C0123ABCDEF",
        projectTitle: "t",
        kind: "알림",
        title: "제목",
      },
      { sleep: async () => {} },
    );
    expect(messageCalls()).toHaveLength(1);
    expect(telegram.sendTelegramMessage).toHaveBeenCalledTimes(1);
  });

  it("on: a failure is not retried and sends no alert (parallel mode unchanged)", async () => {
    fetchMock.mockResolvedValue(jsonResponse(503, { error: "down" }));
    await mirrorToRecords({
      group: "startpackage",
      channelId: "C0123ABCDEF",
      ts: "1.2",
      projectTitle: "t",
      kind: "알림",
      title: "제목",
    });
    expect(messageCalls()).toHaveLength(1);
    expect(telegram.sendTelegramMessage).not.toHaveBeenCalled();
  });

  it("off: alerts when the inbox env is missing", async () => {
    process.env.SLACK_DELIVERY_ENABLED = "0";
    delete process.env.RECORDS_INBOX_TOKEN;
    await postMessage({ channelId: "C0123ABCDEF", text: "안녕" });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(telegram.sendTelegramMessage).toHaveBeenCalledTimes(1);
  });

  it("limits repeated alerts to one per 10 minutes", async () => {
    await alertRecordsFailure("a", {}, 1_000_000);
    await alertRecordsFailure("b", {}, 1_000_000 + 60_000);
    await alertRecordsFailure("c", {}, 1_000_000 + 11 * 60_000);
    expect(telegram.sendTelegramMessage).toHaveBeenCalledTimes(2);
  });
});
