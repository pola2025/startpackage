import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  heicConvert: vi.fn(),
  uploadSensitiveFileToSlack: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: async () => ({ user: { id: "user-1" } }) }));
vi.mock("@/lib/storage/r2Client", () => ({
  uploadToR2: vi.fn(),
  generateFileName: (field: string, name: string) => `${field}_${name}`,
  validateR2Config: () => undefined,
}));
vi.mock("@/lib/notification/slackClient", () => ({
  uploadSensitiveFileToSlack: mocks.uploadSensitiveFileToSlack,
}));
vi.mock("@/lib/d1/runtime", () => ({ isD1RuntimeEnabled: () => true }));
vi.mock("@/lib/d1/service-client", () => ({
  callDataService: async () => ({ slackChannelId: "C1", 이름: "홍길동" }),
}));
vi.mock("@/lib/prisma", () => ({ default: {} }));
vi.mock("heic-convert", () => ({ default: mocks.heicConvert }));

import { POST } from "./route";

// 갤럭시 '고효율 사진'이 만드는 HEIC 파일 머리(ftyp heic)
const heicBytes = new Uint8Array([
  0,
  0,
  0,
  0x18,
  ...new TextEncoder().encode("ftypheic"),
  0,
  0,
  0,
  0,
  ...new TextEncoder().encode("mif1heic"),
]);
const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);

// jsdom 의 File/FormData 는 서버 Request 와 섞어 쓸 수 없어서 라우트가 읽는 값만 흉내 낸다.
function upload(name: string, type: string, bytes: Uint8Array, field: string) {
  const file = {
    name,
    type,
    size: bytes.length,
    arrayBuffer: async () =>
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  };
  return POST({
    headers: new Headers(),
    formData: async () => ({
      get: (key: string) => (key === "file" ? file : field),
    }),
  } as unknown as Request);
}

describe("POST /api/upload HEIC", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.uploadSensitiveFileToSlack.mockResolvedValue(true);
  });

  it("카드 HEIC 사진을 JPEG로 바꿔 슬랙에 보낸다", async () => {
    mocks.heicConvert.mockResolvedValue(jpegBytes.buffer);

    const res = await upload(
      "33388.heic",
      "image/heic",
      heicBytes,
      "해외결제카드앞면URL",
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      url: "SLACK_ONLY",
      filename: "33388.jpg",
      mimeType: "image/jpeg",
    });
    expect(mocks.heicConvert).toHaveBeenCalledWith(
      expect.objectContaining({ format: "JPEG" }),
    );
    const sent = mocks.uploadSensitiveFileToSlack.mock.calls[0][0];
    expect(sent.fileName).toMatch(/^해외결제카드 앞면_\d+\.jpg$/);
    expect([...sent.buffer]).toEqual([...jpegBytes]);
  });

  it("변환에 실패하면 화면 캡처를 안내한다", async () => {
    mocks.heicConvert.mockRejectedValue(new Error("unsupported"));

    const res = await upload(
      "a.heic",
      "image/heic",
      heicBytes,
      "해외결제카드앞면URL",
    );

    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain("화면 캡처");
    expect(mocks.uploadSensitiveFileToSlack).not.toHaveBeenCalled();
  });
});
