import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const slack = vi.hoisted(() => ({
  postMessage: vi.fn(),
  uploadV2: vi.fn(),
  create: vi.fn(),
  list: vi.fn(),
  info: vi.fn(),
}));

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

import { classifyFile, mirrorToRecords, slackToRecordsContent } from "./mirror";
import {
  createSlackChannel,
  postMessage,
  uploadSensitiveFileToSlack,
} from "@/lib/notification/slackClient";

const URL_BASE = "https://inbox.test";

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("records mirror", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
    process.env.SLACK_BOT_TOKEN = "xoxb-test";
    delete process.env.RECORDS_INBOX_URL;
    delete process.env.RECORDS_INBOX_TOKEN;
    fetchMock.mockResolvedValue(
      jsonResponse(202, { id: "m1", duplicate: false }),
    );
    slack.postMessage.mockResolvedValue({
      ok: true,
      ts: "1764650000.123456",
      channel: "C_ONE",
    });
    slack.info.mockResolvedValue({ channel: { name: "29gi_seongeunju" } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function enable() {
    process.env.RECORDS_INBOX_URL = URL_BASE;
    process.env.RECORDS_INBOX_TOKEN = "rib_test";
  }

  it("does nothing without env vars", async () => {
    const ok = await postMessage({ channelId: "C_ONE", text: "안녕" });
    expect(ok).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the same message to the inbox with slack-based keys", async () => {
    enable();
    const ok = await postMessage({
      channelId: "C_ONE",
      kind: "상태 변경",
      text: "📝 상태 변경 - 시안확인",
      blocks: [
        { type: "section", text: { type: "mrkdwn", text: "📝 *상태 변경*" } },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: "*단계:*\n상태 변경" },
            { type: "mrkdwn", text: "*비밀번호:*\nab12!@#" },
          ],
        },
      ],
    });
    expect(ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${URL_BASE}/v1/messages`);
    expect(init.headers.authorization).toBe("Bearer rib_test");
    const body = JSON.parse(init.body);
    expect(body.sourceId).toBe("slack:C_ONE:1764650000.123456");
    expect(body.project).toMatchObject({
      key: "slack:C_ONE",
      group: "startpackage",
    });
    expect(body.kind).toBe("상태 변경");
    expect(body.title).toBe("📝 상태 변경");
    // 비밀번호도 가리지 않는다
    expect(body.groups[0].items).toContainEqual(["비밀번호", "ab12!@#"]);
  });

  it("uses the Korean title chosen at channel creation", async () => {
    enable();
    slack.list.mockResolvedValue({ ok: true, channels: [] });
    slack.create.mockResolvedValue({ ok: true, channel: { id: "C_NEW" } });
    slack.postMessage.mockResolvedValue({
      ok: true,
      ts: "1764650001.000100",
      channel: "C_NEW",
    });

    const channelId = await createSlackChannel({
      cohortName: "29기",
      userName: "성은주",
      brandName: "정효기업지원센터",
      userEmail: "a@test.invalid",
      userPhone: "01000000000",
    });
    expect(channelId).toBe("C_NEW");
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.project.key).toBe("slack:C_NEW");
    expect(body.project.title).toBe("29기 · 성은주 · 정효기업지원센터");
    expect(body.kind).toBe("프로젝트 시작");
    // 이후 같은 프로세스의 글도 같은 한글 제목
    await postMessage({ channelId: "C_NEW", text: "다음 글" });
    const next = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(next.project.title).toBe("29기 · 성은주 · 정효기업지원센터");
  });

  it("falls back to the slack channel name for unknown channels", async () => {
    enable();
    slack.postMessage.mockResolvedValue({
      ok: true,
      ts: "1.1",
      channel: "C_OLD",
    });
    await postMessage({ channelId: "C_OLD", text: "글" });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.project.title).toBe("29gi_seongeunju");
  });

  it("keeps the slack flow when the inbox fails or times out", async () => {
    enable();
    fetchMock.mockResolvedValue(jsonResponse(500, { error: "internal" }));
    expect(await postMessage({ channelId: "C_ONE", text: "글" })).toBe(true);
    fetchMock.mockRejectedValue(new Error("network down"));
    expect(await postMessage({ channelId: "C_ONE", text: "글2" })).toBe(true);
    const logged = (
      console.error as unknown as ReturnType<typeof vi.fn>
    ).mock.calls
      .map((call) => String(call.join(" ")))
      .join("\n");
    expect(logged).toContain("[records-mirror]");
    expect(logged).not.toContain("rib_test");
  });

  it("uploads the original bytes first and attaches fileIds", async () => {
    enable();
    slack.uploadV2.mockResolvedValue({
      ok: true,
      files: [{ files: [{ id: "F1", shares: {} }] }],
    });
    fetchMock
      .mockResolvedValueOnce(jsonResponse(201, { fileId: "f_abc", size: 3 }))
      .mockResolvedValueOnce(jsonResponse(202, { id: "m2", duplicate: false }));
    const buffer = Buffer.from([1, 2, 3]);
    const ok = await uploadSensitiveFileToSlack({
      channelId: "C_ONE",
      buffer,
      fileName: "사업자등록증.pdf",
      title: "사업자등록증",
      userName: "홍길동",
    });
    expect(ok).toBe(true);
    const [fileUrl, fileInit] = fetchMock.mock.calls[0];
    expect(fileUrl).toBe(`${URL_BASE}/v1/files`);
    expect(fileInit.headers["content-type"]).toBe("application/pdf");
    expect(fileInit.headers["x-file-name"]).toBe(
      encodeURIComponent("사업자등록증.pdf"),
    );
    expect(fileInit.body).toBe(buffer);
    const msg = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(msg.fileIds).toEqual(["f_abc"]);
    expect(msg.sourceId).toBe("slack:C_ONE:F1");
  });

  it("drops disallowed file types and notes them in the text", async () => {
    enable();
    await mirrorToRecords({
      group: "startpackage",
      channelId: "C_ONE",
      ts: "9.9",
      projectTitle: "제목",
      kind: "파일",
      title: "실행 파일",
      files: [{ name: "setup.exe", bytes: new Uint8Array([1]) }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.fileIds).toEqual([]);
    expect(body.text).toContain("첨부 · setup.exe");
    expect(classifyFile("a.svg", 10).ok).toBe(false);
    expect(classifyFile("a.png", 51 * 1024 * 1024).ok).toBe(false);
    expect(classifyFile("a.HWPX", 10).ok).toBe(true);
  });

  it("converts mentions and links to plain text", () => {
    const out = slackToRecordsContent(
      "🌐 요청\n\n👋 <@U123> 안녕 <https://a.b|링크>",
    );
    expect(out.title).toBe("🌐 요청");
    expect(out.text).toBe("👋  안녕 링크 (https://a.b)");
  });
});
