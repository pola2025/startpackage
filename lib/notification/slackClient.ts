/**
 * 슬랙 클라이언트
 * - 자료 제출 시 자동으로 채널 생성 (기수명_이름_브랜드명)
 * - 이후 모든 진행 과정을 해당 채널에 기록
 */

import { WebClient } from "@slack/web-api";
import { toSlackChannelName } from "@/lib/utils/koreanToRoman";
import { formatPhoneNumber } from "@/lib/utils";
import {
  clearPendingProfileOriginal,
  loadPendingProfileOriginal,
} from "@/lib/storage/profileOriginal";
import {
  clearPendingDisplayOriginal,
  loadPendingDisplayOriginal,
} from "@/lib/storage/displayOriginal";
import {
  DISPLAY_IMAGE_FIELDS,
  isDisplayWebpUrl,
  type DisplayImageField,
} from "@/lib/constants/displayImageFields";
import {
  SUBMISSION_SLACK_FIELDS,
  submissionFieldText,
  toFieldSections,
} from "@/lib/notification/submissionSlackFields";
import {
  fileEventId,
  isSlackChannelId,
  isSlackDeliveryEnabled,
  mirrorInBackground,
  nativeChannelHandle,
  recallProjectTitle,
  rememberProjectTitle,
  slackToRecordsContent,
  type MirrorFileInput,
} from "@/lib/records/mirror";

/** Q&A 고정 채널 */
const QNA_CHANNEL_ID = "C0A5H99LGBU";

/** 수신함 프로젝트 제목: 채널 생성 때 정한 한글 제목, 없으면 슬랙 채널 이름 */
async function resolveRecordsTitle(channelId: string): Promise<string> {
  const known = recallProjectTitle(channelId);
  if (known) return known;
  // 슬랙이 꺼졌거나 슬랙 채널이 아니면 이름을 물어볼 곳이 없다. 제목 자리에 key를 보내면
  // 수신함이 이미 정해진 한글 제목을 바꾸지 않는다.
  if (!viaSlack(channelId)) return channelId;
  try {
    const client = initSlackClient();
    const info = await client?.conversations.info({ channel: channelId });
    const name = info?.channel?.name;
    if (name) {
      rememberProjectTitle(channelId, name);
      return name;
    }
  } catch {
    // 이름을 못 찾으면 채널 ID를 제목으로 쓴다.
  }
  return channelId;
}

function recordsKindFor(channelId: string, kind?: string): string {
  return (
    kind ??
    (channelId === QNA_CHANNEL_ID || channelId === process.env.SLACK_QNA_CHANNEL_ID
      ? "문의"
      : "알림")
  );
}

function recordsTitleFor(parts: (string | undefined)[]): string {
  return parts
    .map((part) => (part ?? "").trim())
    .filter(Boolean)
    .join(" · ");
}

/** files.uploadV2 결과에서 슬랙 ts(없으면 파일 ID)를 찾는다. */
function pickUploadTs(result: unknown, channelId: string): string | null {
  const file = (result as any)?.files?.[0]?.files?.[0];
  if (!file) return null;
  const shares = file.shares ?? {};
  for (const scope of ["public", "private"]) {
    const ts = shares?.[scope]?.[channelId]?.[0]?.ts;
    if (typeof ts === "string" && ts) return ts;
  }
  return typeof file.id === "string" && file.id ? file.id : null;
}

/**
 * 이 채널로 슬랙을 쓸지 정한다.
 * 슬랙 스위치(SLACK_DELIVERY_ENABLED)가 꺼졌거나 채널이 슬랙 ID가 아니면(「채널」 전용 핸들) 수신함으로만 보낸다.
 */
function viaSlack(channelId: string): boolean {
  return isSlackDeliveryEnabled() && isSlackChannelId(channelId);
}

/**
 * 슬랙에 올린 파일을 수신함에도 같은 바이트로 올린다(슬랙 업로드 성공 뒤에만 부른다).
 * 슬랙을 쓰지 않는 채널(result 없음)은 파일 내용 해시로 같은 파일을 한 번만 쌓는다.
 */
async function mirrorUploadedFile(params: {
  channelId: string;
  result: unknown;
  buffer: Buffer;
  fileName: string;
  title: string;
  kind: string;
  text?: string;
}): Promise<void> {
  const native = !viaSlack(params.channelId);
  const ts = native
    ? undefined
    : (pickUploadTs(params.result, params.channelId) ?? undefined);
  if (!native && !ts) return;
  await mirrorInBackground(async () => ({
    group: "startpackage",
    channelId: params.channelId,
    ts,
    eventId: native ? fileEventId(params.title, params.buffer) : undefined,
    projectTitle: await resolveRecordsTitle(params.channelId),
    kind: params.kind,
    title: params.title,
    text: params.text,
    files: [
      { name: params.fileName, bytes: params.buffer } satisfies MirrorFileInput,
    ],
  }));
}

function formatPhoneSafe(phone: unknown): string {
  if (!phone) return "";
  return formatPhoneNumber(String(phone));
}

let slackClient: WebClient | null = null;

/**
 * 슬랙 클라이언트 초기화
 */
function initSlackClient() {
  const SLACK_BOT_TOKEN = process.env.SLACK_BOT_TOKEN;

  if (!SLACK_BOT_TOKEN) {
    console.error("❌ [Slack] SLACK_BOT_TOKEN 환경 변수가 설정되지 않았습니다");
    return null;
  }

  if (!slackClient) {
    try {
      console.log("🔄 [Slack] 클라이언트 초기화 중...");
      slackClient = new WebClient(SLACK_BOT_TOKEN);
      console.log("✅ [Slack] 클라이언트 초기화 완료");
    } catch (error: any) {
      console.error(
        "❌ [Slack] 클라이언트 초기화 실패:",
        error?.message || error,
      );
      return null;
    }
  }
  return slackClient;
}

/**
 * 채널 이름 생성 (한글 자동 로마자 변환)
 * 예: "19기_임혜진_별내사진관" → "19gi_imhyejin_byeollaesajingwan"
 * 슬랙 채널 이름 규칙: 소문자, 숫자, 하이픈, 언더스코어만 허용
 */
function generateChannelName(
  cohortName: string,
  userName: string,
  brandName: string,
): string {
  // 각 부분을 개별적으로 변환
  const cohortPart = toSlackChannelName(cohortName);
  const userPart = toSlackChannelName(userName);
  const brandPart = toSlackChannelName(brandName);

  // 언더스코어로 연결
  const channelName = `${cohortPart}_${userPart}_${brandPart}`;

  console.log(`🔄 [Slack] 채널명 생성:`);
  console.log(`  - 원본: ${cohortName}_${userName}_${brandName}`);
  console.log(`  - 변환: ${channelName}`);

  // 80자 제한
  return channelName.substring(0, 80);
}

/**
 * 이메일로 슬랙 사용자 ID 찾기
 */
async function findUserByEmail(email: string): Promise<string | null> {
  try {
    const client = initSlackClient();
    if (!client || !email) {
      return null;
    }

    const result = await client.users.lookupByEmail({ email });
    return result.user?.id || null;
  } catch (error) {
    console.error("사용자 검색 실패:", error);
    return null;
  }
}

/**
 * 「채널」 수신함에 프로젝트를 직접 만든다(슬랙 없이).
 * 첫 글에 한글 제목을 실어 프로젝트를 upsert하고, 시작 글은 이벤트 ID가 고정이라 다시 불러도 한 번만 쌓인다.
 * 전송이 실패해도 핸들은 돌려준다(실패는 mirror가 재시도하고 텔레그램으로 알린다).
 */
async function createNativeProject(params: {
  handle: string;
  title: string;
  kind: string;
  heading: string;
  fields: [string, string | undefined][];
}): Promise<string> {
  rememberProjectTitle(params.handle, params.title);
  await postMessage({
    channelId: params.handle,
    kind: params.kind,
    eventId: "project-start",
    text: params.heading,
    blocks: [
      { type: "header", text: { type: "plain_text", text: params.heading } },
      {
        type: "section",
        fields: params.fields
          .filter(([, value]) => value)
          .map(([label, value]) => ({
            type: "mrkdwn",
            text: `*${label}:*\n${value}`,
          })),
      },
    ],
  });
  return params.handle;
}

/**
 * 슬랙 채널 생성
 */
export async function createSlackChannel(params: {
  cohortName: string;
  userName: string;
  brandName: string;
  userEmail: string;
  userPhone: string;
}): Promise<string | null> {
  // 슬랙이 꺼진 상태: 슬랙 채널을 만들지 않고 「채널」 프로젝트 핸들(startpackage:<해시>)을 돌려준다.
  // 이 값은 슬랙 채널 ID와 같은 자리(users.slackChannelId)에 저장돼 이후 모든 발송이 그대로 이어진다.
  if (!isSlackDeliveryEnabled()) {
    return createNativeProject({
      handle: nativeChannelHandle(
        params.userEmail ||
          [params.cohortName, params.userName, params.brandName].join("_"),
      ),
      title: recordsTitleFor([
        params.cohortName,
        params.userName,
        params.brandName,
      ]),
      kind: "프로젝트 시작",
      heading: "🎉 새로운 제작 프로젝트 시작",
      fields: [
        ["기수", params.cohortName],
        ["이름", params.userName],
        ["브랜드명", params.brandName],
        ["연락처", formatPhoneSafe(params.userPhone)],
        ["이메일", params.userEmail],
        ["상태", "자료 제출 완료 ✅"],
      ],
    });
  }
  try {
    console.log("🔄 [Slack] 채널 생성 시작");

    const client = initSlackClient();

    if (!client) {
      console.error("❌ [Slack] 클라이언트가 초기화되지 않았습니다");
      console.error(
        `SLACK_BOT_TOKEN 설정 여부: ${process.env.SLACK_BOT_TOKEN ? "✅ 설정됨" : "❌ 미설정"}`,
      );
      return null;
    }

    const channelName = generateChannelName(
      params.cohortName,
      params.userName,
      params.brandName,
    );

    console.log(`🔄 [Slack] 생성할 채널 이름: ${channelName}`);
    const recordsTitle = recordsTitleFor([
      params.cohortName,
      params.userName,
      params.brandName,
    ]);

    // 기존 채널 확인
    console.log(`🔍 [Slack] 기존 채널 검색 중...`);
    const existingChannel = await findChannelByName(channelName);
    if (existingChannel) {
      console.log(
        `✅ [Slack] 기존 채널 사용: ${channelName} (${existingChannel})`,
      );
      rememberProjectTitle(existingChannel, recordsTitle);
      return existingChannel;
    }

    // 새 채널 생성
    console.log(`🔄 [Slack] 새 채널 생성 중: ${channelName}`);
    const result = await client.conversations.create({
      name: channelName,
      is_private: false,
    });

    console.log(
      `🔍 [Slack] conversations.create 결과:`,
      JSON.stringify(result, null, 2),
    );

    if (!result.ok || !result.channel?.id) {
      console.error(
        `❌ [Slack] 채널 생성 실패 - result.ok: ${result.ok}, channel ID: ${result.channel?.id}`,
      );
      console.error(`❌ [Slack] 에러 상세:`, result.error || "Unknown error");
      throw new Error(`채널 생성 실패: ${result.error || "Unknown error"}`);
    }

    const channelId = result.channel.id;
    rememberProjectTitle(channelId, recordsTitle);

    // 관리자들을 채널에 초대
    const adminEmails = process.env.SLACK_ADMIN_EMAILS;
    const invitedUserIds: string[] = [];

    if (adminEmails) {
      const emails = adminEmails.split(",").map((e) => e.trim());

      for (const email of emails) {
        const userId = await findUserByEmail(email);
        if (userId) {
          try {
            await client.conversations.invite({
              channel: channelId,
              users: userId,
            });
            invitedUserIds.push(userId);
            console.log(`✅ 관리자(${email})를 채널에 초대했습니다`);
          } catch (error) {
            console.error(`관리자(${email}) 초대 실패:`, error);
          }
        }
      }
    }

    // 초기 메시지 전송 (자료 제출 정보 + 관리자 멘션)
    const mentionText =
      invitedUserIds.length > 0
        ? `\n\n👋 ${invitedUserIds.map((id) => `<@${id}>`).join(" ")} 새로운 프로젝트가 시작되었습니다!`
        : "";

    await postMessage({
      channelId,
      kind: "프로젝트 시작",
      text: `🎉 새로운 제작 프로젝트 시작${mentionText}`,
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "🎉 새로운 제작 프로젝트 시작",
          },
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: `*기수:*\n${params.cohortName}`,
            },
            {
              type: "mrkdwn",
              text: `*이름:*\n${params.userName}`,
            },
            {
              type: "mrkdwn",
              text: `*브랜드명:*\n${params.brandName}`,
            },
            {
              type: "mrkdwn",
              text: `*연락처:*\n${formatPhoneSafe(params.userPhone)}`,
            },
            {
              type: "mrkdwn",
              text: `*이메일:*\n${params.userEmail}`,
            },
            {
              type: "mrkdwn",
              text: `*상태:*\n자료 제출 완료 ✅`,
            },
          ],
        },
        ...(invitedUserIds.length > 0
          ? [
              {
                type: "section" as const,
                text: {
                  type: "mrkdwn" as const,
                  text: `👋 ${invitedUserIds.map((id) => `<@${id}>`).join(" ")} 새로운 프로젝트가 시작되었습니다!`,
                },
              },
            ]
          : []),
        {
          type: "context",
          elements: [
            {
              type: "mrkdwn",
              text: `📅 ${new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}`,
            },
          ],
        },
      ],
    });

    console.log(`✅ [Slack] 채널 생성 성공: ${channelName} (${channelId})`);
    return channelId;
  } catch (error: any) {
    console.error("❌ [Slack] 채널 생성 실패:");
    console.error("  - Error name:", error?.name);
    console.error("  - Error message:", error?.message);
    console.error("  - Error stack:", error?.stack);
    console.error("  - Error data:", error?.data);
    console.error("  - Full error:", JSON.stringify(error, null, 2));
    return null;
  }
}

/**
 * 채널 이름으로 채널 ID 찾기
 */
async function findChannelByName(channelName: string): Promise<string | null> {
  try {
    const client = initSlackClient();

    if (!client) {
      console.error("❌ [Slack] findChannelByName: 클라이언트 미초기화");
      return null;
    }

    console.log(`🔍 [Slack] 채널 목록 조회 중 (searching for: ${channelName})`);
    const result = await client.conversations.list({
      types: "public_channel,private_channel",
      limit: 1000,
    });

    if (!result.ok || !result.channels) {
      console.error(
        `❌ [Slack] 채널 목록 조회 실패 - ok: ${result.ok}, channels: ${result.channels?.length || 0}`,
      );
      return null;
    }

    console.log(
      `✅ [Slack] 채널 목록 조회 성공 - 총 ${result.channels.length}개 채널`,
    );
    const channel = result.channels.find((ch) => ch.name === channelName);
    if (channel) {
      console.log(`✅ [Slack] 기존 채널 발견: ${channelName} (${channel.id})`);
    } else {
      console.log(`ℹ️ [Slack] 기존 채널 없음: ${channelName}`);
    }
    return channel?.id || null;
  } catch (error: any) {
    console.error("❌ [Slack] 채널 검색 실패:", error?.message || error);
    return null;
  }
}

/**
 * 슬랙 메시지 전송
 */
export async function postMessage(params: {
  channelId: string;
  text: string;
  blocks?: any[];
  /** 「채널」 수신함 칩 문구(20자 이내). 없으면 「알림」(Q&A 채널은 「문의」) */
  kind?: string;
  /** 슬랙 없이 보낼 때의 고유 이벤트 ID(같은 값이면 한 번만 쌓인다). 없으면 내용 해시와 10분 구간 */
  eventId?: string;
}): Promise<boolean> {
  // 슬랙이 꺼졌거나 슬랙 채널이 아니면 「채널」 수신함으로만 보낸다.
  if (!viaSlack(params.channelId)) {
    await mirrorInBackground(async () => ({
      group: "startpackage",
      channelId: params.channelId,
      eventId: params.eventId,
      projectTitle: await resolveRecordsTitle(params.channelId),
      kind: recordsKindFor(params.channelId, params.kind),
      ...slackToRecordsContent(params.text, params.blocks),
    }));
    return true;
  }
  try {
    const client = initSlackClient();

    if (!client) {
      console.error("슬랙 클라이언트가 초기화되지 않았습니다");
      return false;
    }

    const result = await client.chat.postMessage({
      channel: params.channelId,
      text: params.text,
      blocks: params.blocks,
    });

    if (!result.ok) {
      throw new Error("메시지 전송 실패");
    }

    console.log(`✅ 슬랙 메시지 전송 성공: ${params.channelId}`);

    // 「채널」 수신함에도 같은 내용을 보낸다. 실패해도 슬랙 흐름은 그대로.
    const sentChannel =
      typeof result.channel === "string" && result.channel
        ? result.channel
        : params.channelId;
    if (typeof result.ts === "string" && result.ts) {
      const ts = result.ts;
      await mirrorInBackground(async () => {
        const content = slackToRecordsContent(params.text, params.blocks);
        return {
          group: "startpackage",
          channelId: sentChannel,
          ts,
          projectTitle: await resolveRecordsTitle(sentChannel),
          kind: recordsKindFor(sentChannel, params.kind),
          ...content,
        };
      });
    }
    return true;
  } catch (error: any) {
    console.error(
      "슬랙 메시지 전송 실패:",
      error?.data?.error || error?.message || error,
    );
    return false;
  }
}

/**
 * 진행 상황 업데이트 (일자와 내용 기록)
 */
export async function logProgress(params: {
  channelId: string;
  stage: string;
  status: string;
  details?: Record<string, string>;
  emoji?: string;
}): Promise<boolean> {
  const { channelId, stage, status, details, emoji = "📝" } = params;

  const fields: any[] = [
    {
      type: "mrkdwn",
      text: `*단계:*\n${stage}`,
    },
    {
      type: "mrkdwn",
      text: `*상태:*\n${status}`,
    },
  ];

  if (details) {
    Object.entries(details).forEach(([key, value]) => {
      // 빈 값은 제외
      if (value && value.toString().trim()) {
        fields.push({
          type: "mrkdwn",
          text: `*${key}:*\n${value}`,
        });
      }
    });
  }

  return postMessage({
    channelId,
    kind: stage,
    text: `${emoji} ${stage} - ${status}`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `${emoji} *${stage}*`,
        },
      },
      {
        type: "section",
        fields,
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `📅 ${new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}`,
          },
        ],
      },
      {
        type: "divider",
      },
    ],
  });
}

/**
 * 민감 정보 파일을 버퍼에서 직접 슬랙으로 업로드
 * R2에 저장하지 않고 메모리에서 바로 전송
 * @param buffer 파일 버퍼 (메모리에서 직접)
 * @param channelId 슬랙 채널 ID
 * @param fileName 파일명
 * @param title 표시될 제목
 * @param userName 사용자 이름 (선택)
 */
export async function uploadSensitiveFileToSlack(params: {
  channelId: string;
  buffer: Buffer;
  fileName: string;
  title: string;
  userName?: string;
}): Promise<boolean> {
  if (!viaSlack(params.channelId)) {
    await mirrorUploadedFile({
      channelId: params.channelId,
      result: null,
      buffer: params.buffer,
      fileName: params.fileName,
      title: params.title,
      kind: "파일",
      text: params.userName ? `${params.title} - ${params.userName}` : undefined,
    });
    return true;
  }
  try {
    const client = initSlackClient();
    if (!client) {
      console.error("🔐 [Slack] 민감 파일 업로드 실패: 클라이언트 미초기화");
      return false;
    }

    console.log(
      `🔐 [Slack] 민감 파일 업로드 시작: ${params.title} (${params.buffer.length} bytes)`,
    );

    const result = await client.files.uploadV2({
      channel_id: params.channelId,
      file: params.buffer,
      filename: params.fileName,
      title: params.title,
      initial_comment: `🔐 *${params.title}*${params.userName ? ` - ${params.userName}` : ""}\n_이 파일은 보안을 위해 서버에 저장되지 않습니다_`,
    });

    if (result.ok) {
      console.log(`✅ [Slack] 민감 파일 업로드 성공: ${params.title}`);
      await mirrorUploadedFile({
        channelId: params.channelId,
        result,
        buffer: params.buffer,
        fileName: params.fileName,
        title: params.title,
        kind: "파일",
        text: params.userName
          ? `${params.title} - ${params.userName}`
          : undefined,
      });
      return true;
    } else {
      console.error(`❌ [Slack] 민감 파일 업로드 실패:`, result);
      return false;
    }
  } catch (error) {
    console.error(`❌ [Slack] 민감 파일 업로드 오류:`, error);
    return false;
  }
}

/**
 * 프로필 사진 원본을 버퍼에서 직접 슬랙으로 업로드
 * - 디자인 작업에는 원본 해상도가 필요하므로 압축 없이 원본 전송
 * - R2에는 별도로 webp 압축본이 저장됨 (표시용)
 * @param buffer 원본 파일 버퍼 (압축 전)
 * @param channelId 슬랙 채널 ID
 * @param fileName 파일명
 * @param userName 사용자 이름 (선택)
 */
export async function uploadProfilePhotoToSlack(params: {
  channelId: string;
  buffer: Buffer;
  fileName: string;
  userName?: string;
}): Promise<boolean> {
  if (!viaSlack(params.channelId)) {
    await mirrorUploadedFile({
      channelId: params.channelId,
      result: null,
      buffer: params.buffer,
      fileName: params.fileName,
      title: "프로필 사진 (원본)",
      kind: "파일",
      text: params.userName ? `프로필 사진 원본 - ${params.userName}` : undefined,
    });
    return true;
  }
  try {
    const client = initSlackClient();
    if (!client) {
      console.error("📸 [Slack] 프로필 원본 업로드 실패: 클라이언트 미초기화");
      return false;
    }

    console.log(
      `📸 [Slack] 프로필 원본 업로드 시작: ${params.fileName} (${params.buffer.length} bytes)`,
    );

    const result = await client.files.uploadV2({
      channel_id: params.channelId,
      file: params.buffer,
      filename: params.fileName,
      title: "프로필 사진 (원본)",
      initial_comment: `📸 *프로필 사진 원본*${params.userName ? ` - ${params.userName}` : ""}\n_디자인 작업용 원본 해상도입니다_`,
    });

    if (result.ok) {
      console.log(`✅ [Slack] 프로필 원본 업로드 성공`);
      await mirrorUploadedFile({
        channelId: params.channelId,
        result,
        buffer: params.buffer,
        fileName: params.fileName,
        title: "프로필 사진 (원본)",
        kind: "파일",
        text: params.userName
          ? `프로필 사진 원본 - ${params.userName}`
          : undefined,
      });
      return true;
    } else {
      console.error(`❌ [Slack] 프로필 원본 업로드 실패:`, result);
      return false;
    }
  } catch (error) {
    console.error(`❌ [Slack] 프로필 원본 업로드 오류:`, error);
    return false;
  }
}

/**
 * 슬랙에 아직 못 보낸 프로필 원본이 있으면 올리고, 올라가면 서버 보관분을 지운다.
 * 표시용 webp 는 슬랙에 올리지 않으므로 프로필 사진은 원본 전송 경로로만 보낸다.
 * @returns 이번에 원본을 올렸으면 true
 */
export async function sendPendingProfileOriginal(params: {
  userId: string;
  channelId: string;
  userName?: string;
}): Promise<boolean> {
  const pending = await loadPendingProfileOriginal(params.userId);
  if (!pending) return false;

  const sent = await uploadProfilePhotoToSlack({
    channelId: params.channelId,
    buffer: pending.buffer,
    fileName: `프로필사진_원본_${Date.now()}.${pending.extension}`,
    userName: params.userName,
  });
  if (sent) await clearPendingProfileOriginal(params.userId);
  return sent;
}

/**
 * 이미지 원본을 슬랙에 업로드 (로고 참고 이미지·기존 로고·사업자등록증)
 * 관리자 화면에는 webp 를 두고, 슬랙에는 이 원본만 올린다.
 */
export async function uploadOriginalImageToSlack(params: {
  channelId: string;
  buffer: Buffer;
  fileName: string;
  title: string;
  userName?: string;
}): Promise<boolean> {
  const text = params.userName ? `${params.title} - ${params.userName}` : undefined;
  if (!viaSlack(params.channelId)) {
    await mirrorUploadedFile({
      channelId: params.channelId,
      result: null,
      buffer: params.buffer,
      fileName: params.fileName,
      title: params.title,
      kind: "파일",
      text,
    });
    return true;
  }
  try {
    const client = initSlackClient();
    if (!client) return false;
    const result = await client.files.uploadV2({
      channel_id: params.channelId,
      file: params.buffer,
      filename: params.fileName,
      title: params.title,
      initial_comment: `🖼️ *${params.title}*${params.userName ? ` - ${params.userName}` : ""}`,
    });
    if (result.ok) {
      await mirrorUploadedFile({
        channelId: params.channelId,
        result,
        buffer: params.buffer,
        fileName: params.fileName,
        title: params.title,
        kind: "파일",
        text,
      });
    }
    return Boolean(result.ok);
  } catch (error) {
    console.error(`❌ [Slack] ${params.title} 업로드 실패:`, error);
    return false;
  }
}

/** 채널이 생기기 전에 올라와 보관 중이던 이미지 원본을 모두 슬랙에 올리고 지운다. */
export async function sendPendingDisplayOriginals(params: {
  userId: string;
  channelId: string;
  userName?: string;
}): Promise<number> {
  let sentCount = 0;
  for (const field of Object.keys(
    DISPLAY_IMAGE_FIELDS,
  ) as DisplayImageField[]) {
    const pending = await loadPendingDisplayOriginal(params.userId, field);
    if (!pending) continue;
    const label = DISPLAY_IMAGE_FIELDS[field].label;
    const sent = await uploadOriginalImageToSlack({
      channelId: params.channelId,
      buffer: pending.buffer,
      fileName: `${label.replace(/s+/g, "_")}_원본_${Date.now()}.${pending.extension}`,
      title: `${label} (원본)`,
      userName: params.userName,
    });
    if (sent) {
      await clearPendingDisplayOriginal(params.userId, field).catch(
        () => undefined,
      );
      sentCount += 1;
    }
  }
  return sentCount;
}

/**
 * 슬랙에 파일 업로드
 */
export async function uploadFileToSlack(params: {
  channelId: string;
  filePath: string;
  fileName: string;
  title: string;
}): Promise<boolean> {
  try {
    const client = initSlackClient();
    if (!client && viaSlack(params.channelId)) {
      console.error("슬랙 클라이언트가 초기화되지 않았습니다");
      return false;
    }

    const fs = require("fs");
    const path = require("path");

    let fileContent: Buffer;
    let finalFileName: string;

    // R2 URL인지 확인 (https://로 시작하는 경우)
    if (
      params.filePath.startsWith("http://") ||
      params.filePath.startsWith("https://")
    ) {
      console.log(`🌐 R2 URL에서 파일 다운로드: ${params.filePath}`);

      try {
        // R2에서 파일 다운로드
        const response = await fetch(params.filePath);
        if (!response.ok) {
          console.error(
            `R2 파일 다운로드 실패: ${response.status} ${response.statusText}`,
          );
          return false;
        }

        const arrayBuffer = await response.arrayBuffer();
        fileContent = Buffer.from(arrayBuffer);

        // URL에서 확장자 추출
        const urlPath = new URL(params.filePath).pathname;
        const actualExtension = path.extname(urlPath); // .pdf, .jpg 등
        const baseFileName = params.fileName.replace(/\.[^/.]+$/, ""); // 확장자 제거
        finalFileName = baseFileName + actualExtension; // 실제 확장자로 조합

        console.log(`✅ R2 파일 다운로드 성공: ${fileContent.length} bytes`);
      } catch (error) {
        console.error(`R2 파일 다운로드 오류:`, error);
        return false;
      }
    } else {
      // 로컬 파일 경로 처리 (기존 로직)
      let fullPath = params.filePath;
      if (fullPath.startsWith("/uploads/")) {
        fullPath = path.join(process.cwd(), "public", fullPath);
      }

      // 파일이 존재하는지 확인
      if (!fs.existsSync(fullPath)) {
        console.error(`파일을 찾을 수 없습니다: ${fullPath}`);
        return false;
      }

      // 실제 파일의 확장자 추출
      const actualExtension = path.extname(fullPath); // .pdf, .jpg 등
      const baseFileName = params.fileName.replace(/\.[^/.]+$/, ""); // 확장자 제거
      finalFileName = baseFileName + actualExtension; // 실제 확장자로 조합

      // 파일 읽기
      fileContent = fs.readFileSync(fullPath);
      console.log(`📂 로컬 파일 읽기 성공: ${fullPath}`);
    }

    console.log(
      `📤 슬랙 파일 업로드 시도: ${finalFileName} (${fileContent.length} bytes)`,
    );

    // 슬랙을 쓰지 않는 채널은 수신함에만 올린다.
    if (!client || !viaSlack(params.channelId)) {
      await mirrorUploadedFile({
        channelId: params.channelId,
        result: null,
        buffer: fileContent,
        fileName: finalFileName,
        title: params.title,
        kind: "파일",
      });
      return true;
    }

    // 슬랙에 파일 업로드 (files.uploadV2 사용)
    const result = await client.files.uploadV2({
      channel_id: params.channelId,
      file: fileContent,
      filename: finalFileName,
      title: params.title,
      initial_comment: `📎 ${params.title}`,
    });

    if (result.ok) {
      await mirrorUploadedFile({
        channelId: params.channelId,
        result,
        buffer: fileContent,
        fileName: finalFileName,
        title: params.title,
        kind: "파일",
      });
    }

    if (result.ok && (result as any).file) {
      console.log(
        `✅ 파일 업로드 성공: ${params.title} (ID: ${(result as any).file.id})`,
      );
      return true;
    } else {
      console.error(`파일 업로드 실패: ${params.title}`, result);
      return false;
    }
  } catch (error) {
    console.error(`파일 업로드 오류: ${params.title}`, error);
    return false;
  }
}

/**
 * 제작 정보 푸시 (자료 제출 완료 시)
 */
export async function pushSubmissionData(params: {
  channelId: string;
  submissionData: Record<string, any>;
  /** 프로필 원본을 찾을 수강생. 없으면 submissionData.userId 를 쓴다. */
  userId?: string;
}): Promise<boolean> {
  const { channelId, submissionData } = params;

  // 관리자 제출정보 화면에 보이는 글자 항목 중 값이 있는 것 전부
  const fields = SUBMISSION_SLACK_FIELDS.filter(
    ([key]) => submissionData[key] && String(submissionData[key]).trim(),
  ).map(([key, label]) => ({
    type: "mrkdwn" as const,
    text: submissionFieldText(key, label, submissionData[key]),
  }));

  // 블록 구성
  const blocks: any[] = [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: "📋 제작 정보",
      },
    },
  ];

  blocks.push(...toFieldSections(fields));

  // 로고 제작 요청사항은 긴 텍스트일 수 있으므로 별도 섹션으로 추가
  if (submissionData["로고제작요청사항"]) {
    blocks.push(
      {
        type: "divider",
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          // section text 는 3000자까지만 받는다
          text: `*🎨 로고 제작 요청사항:*\n${String(submissionData["로고제작요청사항"]).slice(0, 2900)}`,
        },
      },
    );
  }

  // 타임스탬프 추가
  blocks.push({
    type: "context",
    elements: [
      {
        type: "mrkdwn",
        text: `📅 ${new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}`,
      },
    ],
  });

  // 기본 정보 메시지 전송
  const messageResult = await postMessage({
    channelId,
    kind: "제작 정보",
    text: "📋 제작 정보",
    blocks,
  });

  // 초기 제작요청 시 필수 파일만 업로드
  const fileFields = [
    {
      key: "사업자등록증URL",
      label: "사업자등록증",
      fileName: "사업자등록증.jpg",
    },
    { key: "로고URL", label: "로고파일", fileName: "로고.jpg" },
  ];

  for (const { key, label, fileName } of fileFields) {
    const filePath = submissionData[key];
    // 표시용 webp 는 올리지 않는다. 원본은 업로드 때 보냈거나 아래에서 보관분을 보낸다.
    if (filePath && !isDisplayWebpUrl(filePath)) {
      await uploadFileToSlack({
        channelId,
        filePath,
        fileName,
        title: label,
      });
    }
  }

  // 프로필 사진은 표시용 webp 대신 아직 못 보낸 원본만 올린다.
  const profileOwnerId = params.userId ?? submissionData.userId;
  if (submissionData.프로필사진URL && typeof profileOwnerId === "string") {
    await sendPendingProfileOriginal({ userId: profileOwnerId, channelId });
  }
  if (typeof profileOwnerId === "string") {
    await sendPendingDisplayOriginals({
      userId: profileOwnerId,
      channelId,
    }).catch(() => 0);
  }

  return messageResult;
}

/**
 * 상태 변경 로그
 */
export async function logStateChange(params: {
  channelId: string;
  fromState: string;
  toState: string;
  changedBy?: string;
}): Promise<boolean> {
  const { channelId, fromState, toState, changedBy } = params;

  const emoji = getStateEmoji(toState);

  // 빈 값 필터링
  const details: Record<string, string> = {};
  if (fromState && fromState.trim()) details["이전 상태"] = fromState;
  if (toState && toState.trim()) details["변경 후"] = toState;
  if (changedBy && changedBy.trim()) details["변경자"] = changedBy;

  return logProgress({
    channelId,
    stage: "상태 변경",
    status: toState,
    details,
    emoji,
  });
}

/**
 * 상태별 이모지
 */
function getStateEmoji(state: string): string {
  const emojiMap: Record<string, string> = {
    자료제출중: "📝",
    제작진행중: "🎨",
    시안확인: "👀",
    발주요청: "🚀",
    제작완료: "✅",
  };

  return emojiMap[state] || "📌";
}

/**
 * 시안 업로드 로그
 */
export async function logDesignUpload(params: {
  channelId: string;
  itemName: string;
  designUrl: string;
  version?: number;
}): Promise<boolean> {
  const { channelId, itemName, designUrl, version } = params;

  const versionText = version ? `(버전 ${version})` : "";

  // 먼저 메시지 전송
  await postMessage({
    channelId,
    kind: "시안",
    text: `🎨 시안 업로드: ${itemName} ${versionText}`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `🎨 *시안 업로드: ${itemName}* ${versionText}`,
        },
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `📅 ${new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}`,
          },
        ],
      },
    ],
  });

  // 그 다음 실제 파일 업로드
  return uploadFileToSlack({
    channelId,
    filePath: designUrl,
    fileName: `${itemName}_시안${versionText}.jpg`,
    title: `${itemName} 시안${versionText}`,
  });
}

/**
 * 발주 로그
 */
export async function logOrder(params: {
  channelId: string;
  printItems: string[];
  expectedDate?: Date;
}): Promise<boolean> {
  const { channelId, printItems, expectedDate } = params;

  // 빈 값 필터링
  const details: Record<string, string> = {};
  if (printItems && printItems.length > 0) {
    details["발주 항목"] = printItems.join(", ");
  }
  if (expectedDate) {
    details["예상 완료일"] = expectedDate.toLocaleDateString("ko-KR");
  }

  return logProgress({
    channelId,
    stage: "발주 요청 접수",
    status: "관리자 승인 대기 중",
    details,
    emoji: "📋",
  });
}

/**
 * 제작 완료 로그
 */
export async function logProductionComplete(params: {
  channelId: string;
  itemName: string;
  trackingNumber?: string;
}): Promise<boolean> {
  const { channelId, itemName, trackingNumber } = params;

  // 빈 값 필터링
  const details: Record<string, string> = {};
  if (itemName && itemName.trim()) details["완료 항목"] = itemName;
  if (trackingNumber && trackingNumber.trim())
    details["송장번호"] = trackingNumber;

  return logProgress({
    channelId,
    stage: "제작 완료",
    status: `${itemName} 제작 완료`,
    details,
    emoji: "✅",
  });
}

/**
 * 홈페이지 전용 슬랙 채널 생성
 * 형식: startpackage-YYYYMMDD-브랜드명
 */
export async function createHomepageSlackChannel(params: {
  brandName: string;
  userName: string;
  cohortName?: string;
  userEmail?: string;
  userPhone?: string;
}): Promise<string | null> {
  if (!isSlackDeliveryEnabled()) {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    return createNativeProject({
      handle: nativeChannelHandle(
        "homepage",
        params.userEmail || params.userName,
        params.brandName,
        dateStr,
      ),
      title: recordsTitleFor([
        params.cohortName,
        params.userName,
        params.brandName,
      ]),
      kind: "홈페이지 요청",
      heading: "🌐 홈페이지 제작 요청",
      fields: [
        ["브랜드명", params.brandName],
        ["이름", params.userName],
        ["기수", params.cohortName],
        ["연락처", params.userPhone ? formatPhoneSafe(params.userPhone) : ""],
        ["이메일", params.userEmail],
      ],
    });
  }
  try {
    console.log(`🔄 [Slack] 홈페이지 채널 생성 시작`, params);

    const client = initSlackClient();

    if (!client) {
      console.error("❌ [Slack] 클라이언트가 초기화되지 않았습니다");
      return null;
    }

    // 날짜 생성 (YYYYMMDD 형식)
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, ""); // 20251127

    // 브랜드명을 슬랙 채널명 형식으로 변환
    const brandPart = toSlackChannelName(params.brandName);

    // 채널명: startpackage-날짜-브랜드명
    const channelName = `startpackage-${dateStr}-${brandPart}`.substring(0, 80);

    console.log(`🔄 [Slack] 생성할 홈페이지 채널 이름: ${channelName}`);

    // 기존 채널 확인
    const recordsTitle = recordsTitleFor([
      params.cohortName,
      params.userName,
      params.brandName,
    ]);
    const existingChannel = await findChannelByName(channelName);
    if (existingChannel) {
      console.log(
        `✅ [Slack] 기존 홈페이지 채널 사용: ${channelName} (${existingChannel})`,
      );
      rememberProjectTitle(existingChannel, recordsTitle);
      return existingChannel;
    }

    // 새 채널 생성
    console.log(`🔄 [Slack] 새 홈페이지 채널 생성 중: ${channelName}`);
    const result = await client.conversations.create({
      name: channelName,
      is_private: false,
    });

    if (!result.ok || !result.channel?.id) {
      console.error(
        `❌ [Slack] 홈페이지 채널 생성 실패:`,
        result.error || "Unknown error",
      );
      throw new Error(`채널 생성 실패: ${result.error || "Unknown error"}`);
    }

    const channelId = result.channel.id;
    rememberProjectTitle(channelId, recordsTitle);

    // 관리자들을 채널에 초대
    const adminEmails = process.env.SLACK_ADMIN_EMAILS;
    const invitedUserIds: string[] = [];

    if (adminEmails) {
      const emails = adminEmails.split(",").map((e) => e.trim());

      for (const email of emails) {
        const userId = await findUserByEmail(email);
        if (userId) {
          try {
            await client.conversations.invite({
              channel: channelId,
              users: userId,
            });
            invitedUserIds.push(userId);
            console.log(`✅ 관리자(${email})를 홈페이지 채널에 초대했습니다`);
          } catch (error) {
            console.error(`관리자(${email}) 초대 실패:`, error);
          }
        }
      }
    }

    // 초기 메시지 전송
    const mentionText =
      invitedUserIds.length > 0
        ? `\n\n👋 ${invitedUserIds.map((id) => `<@${id}>`).join(" ")} 홈페이지 제작 요청이 접수되었습니다!`
        : "";

    await postMessage({
      channelId,
      kind: "홈페이지 요청",
      text: `🌐 홈페이지 제작 요청${mentionText}`,
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "🌐 홈페이지 제작 요청",
          },
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: `*브랜드명:*\n${params.brandName}`,
            },
            {
              type: "mrkdwn",
              text: `*이름:*\n${params.userName}`,
            },
            ...(params.cohortName
              ? [
                  {
                    type: "mrkdwn",
                    text: `*기수:*\n${params.cohortName}`,
                  },
                ]
              : []),
            ...(params.userPhone
              ? [
                  {
                    type: "mrkdwn",
                    text: `*연락처:*\n${formatPhoneSafe(params.userPhone)}`,
                  },
                ]
              : []),
            ...(params.userEmail
              ? [
                  {
                    type: "mrkdwn",
                    text: `*이메일:*\n${params.userEmail}`,
                  },
                ]
              : []),
          ],
        },
        ...(invitedUserIds.length > 0
          ? [
              {
                type: "section" as const,
                text: {
                  type: "mrkdwn" as const,
                  text: `👋 ${invitedUserIds.map((id) => `<@${id}>`).join(" ")} 홈페이지 제작 요청이 접수되었습니다!`,
                },
              },
            ]
          : []),
        {
          type: "context",
          elements: [
            {
              type: "mrkdwn",
              text: `📅 ${new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}`,
            },
          ],
        },
      ],
    });

    console.log(
      `✅ [Slack] 홈페이지 채널 생성 성공: ${channelName} (${channelId})`,
    );
    return channelId;
  } catch (error: any) {
    console.error(
      "❌ [Slack] 홈페이지 채널 생성 실패:",
      error?.message || error,
    );
    return null;
  }
}

export default {
  createSlackChannel,
  createHomepageSlackChannel,
  postMessage,
  logProgress,
  pushSubmissionData,
  logStateChange,
  logDesignUpload,
  logOrder,
  logProductionComplete,
  uploadSensitiveFileToSlack,
};
