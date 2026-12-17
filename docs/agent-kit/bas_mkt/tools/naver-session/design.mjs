// Blog look: info, layout, menus, skin. Runs in the background with the session saved by bootstrap.mjs; never logs in.
//   node design.mjs <계정> <설정파일.json> --dry-run   walks every screen, changes nothing, saves screenshots
//   node design.mjs <계정> <설정파일.json>              applies, then opens each screen again to confirm
//   --only info|delivery|layout|skin                  one part (rerun after a stop)
// 설정파일: { "intro": "소개글", "profile": "profile.png", "cover": "mobile-cover.png", "background": "top-bg.png", "layout": "left2" | "homepage" }
//   left2 = 왼쪽 사이드바 2단(기본), homepage = 새 블로그의 1단을 그대로 두고 상단 배경을 크게 쓰는 홈페이지형
// Controls are found by the words on the screen (2026-10-17 survey). A missing word stops the run before that screen is saved.
// Exit codes: 0 ok · 2 no session · 3 session cookie only · 10 bad file · 12 screen differs · 13 profile in use · 14 saved but not confirmed · 64 usage
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { accountArg, openProfile, nidAuth, readMeta, writeMeta, logLine, PRIVATE } from "./common.mjs";

const OFF_MENUS = ["이웃커넥트", "태그", "최근댓글", "이웃블로그"];
const TITLE_HEIGHT = "500";
const PARTS = ["info", "delivery", "layout", "skin"];
class Stop extends Error {}

export function loadDesign(file) {
  const d = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")), dir = path.dirname(file), errors = [];
  if (d.intro && [...d.intro].length > 200) errors.push("소개글은 200자 안입니다.");
  if (!["left2", "homepage"].includes((d.layout ||= "left2"))) errors.push('layout은 "left2"나 "homepage"입니다.');
  for (const k of ["profile", "cover", "background"]) {
    if (!d[k]) continue;
    d[k] = path.resolve(dir, d[k]);
    if (!fs.existsSync(d[k])) errors.push(`${k} 파일이 없습니다: ${d[k]}`);
    else if (fs.statSync(d[k]).size >= 10 * 1024 * 1024) errors.push(`${k} 파일은 10MB보다 작아야 합니다.`);
  }
  return { d, errors };
}

const pause = (page, ms = 900) => page.waitForTimeout(ms + Math.random() * 700);

// Old admin screens live in frames and popups, so every lookup covers all of them, newest window first.
async function locate(page, build, what, { last = false, timeout = 12000 } = {}) {
  const until = Date.now() + timeout;
  do {
    for (const p of page.context().pages().reverse()) for (const f of p.frames()) {
      const all = await build(f).all().catch(() => []);
      for (const one of last ? all.reverse() : all) if (await one.isVisible().catch(() => false)) return one;
    }
    await page.waitForTimeout(300);
  } while (Date.now() < until);
  throw new Stop(`화면에서 "${what}"을(를) 찾지 못했습니다.`);
}
const byText = (text) => (f) => f.locator(`a, button, label, span, li, strong, input[type="button"], input[type="submit"]`).filter({ hasText: new RegExp(`^\\s*${text}\\s*$`) }).or(f.locator(`input[value="${text}"], img[alt="${text}"]`));
async function tap(page, text, last) {
  await (await locate(page, byText(text), text, { last })).click({ delay: 70 });
  await pause(page);
}
// The checkbox or radio that belongs to a visible word: its label, or the closest box in the same row.
async function box(page, text) {
  const word = await locate(page, byText(text), text);
  const handle = await word.evaluateHandle((el) => {
    if (el.control) return el.control;
    for (let n = el, i = 0; n && i < 4; n = n.parentElement, i++) {
      const found = n.querySelectorAll('input[type="checkbox"], input[type="radio"]');
      if (found.length === 1) return found[0];
    }
    return null;
  });
  const input = handle.asElement();
  if (!input) throw new Stop(`"${text}" 옆의 선택 칸을 찾지 못했습니다.`);
  return { word, input, on: () => input.evaluate((i) => i.checked) };
}
async function setBox(page, text, want) {
  const b = await box(page, text);
  if ((await b.on()) === want) return;
  await b.input.click({ delay: 60 }).catch(() => b.word.click({ delay: 60 }));
  await pause(page, 400);
  if ((await b.on()) !== want) throw new Stop(`"${text}"이(가) 바뀌지 않았습니다.`);
}
async function upload(page, button, file) {
  const [chooser] = await Promise.all([page.waitForEvent("filechooser", { timeout: 15000 }), button.click({ delay: 70 })]);
  await chooser.setFiles(file);
  await pause(page, 2500);
}
const rowButton = (row, text) => (f) => f.locator(`tr, li, dl, div`).filter({ hasText: row }).locator("a, button, span").filter({ hasText: new RegExp(`^\\s*${text}\\s*$`) });

export async function applyDesign({ ctx, page, admin, d, dry, only, shot, log }) {
  const open = async (tab, item) => {
    await page.goto(admin, { waitUntil: "domcontentloaded" });
    await pause(page, 1500);
    if (/nidlogin/.test(page.url())) throw new Stop("로그인 화면이 나왔습니다. 다시 로그인하지 않습니다.");
    await tap(page, tab);
    if (item) await tap(page, item);
    await pause(page, 1200);
  };
  const save = async (name, text) => {
    await shot(name);
    if (dry) return void (await locate(page, byText(text), text));
    await tap(page, text, true); // the save button is the last one; an attach window may show its own 확인 above it
    await pause(page, 2500);
    log(`${name} 저장`);
  };
  const confirm = (ok, what) => {
    if (!ok) throw Object.assign(new Stop(`저장했지만 다시 열어 보니 "${what}"이(가) 그대로입니다.`), { code: 14 });
  };
  const todo = (part) => !only || only === part;

  if (todo("info") && (d.intro || d.profile || d.cover)) {
    await open("기본 설정", "블로그 정보");
    const intro = await locate(page, (f) => f.locator("textarea"), "소개글 칸");
    if (!dry) {
      if (d.intro) {
        await intro.click();
        await page.keyboard.press("Control+A");
        await page.keyboard.press("Backspace");
        await page.keyboard.type(d.intro, { delay: 60 });
      }
      for (const [row, file] of [["블로그 프로필 이미지", d.profile], ["모바일앱 커버 이미지", d.cover]]) {
        if (!file) continue;
        await (await locate(page, rowButton(row, "등록"), `${row} 등록`)).click({ delay: 70 });
        await pause(page);
        await upload(page, await locate(page, byText("찾아보기"), "찾아보기"), file);
        await tap(page, "확인");
      }
    }
    await save("info", "확인");
    if (!dry && d.intro) {
      await open("기본 설정", "블로그 정보");
      confirm((await (await locate(page, (f) => f.locator("textarea"), "소개글 칸")).inputValue()).trim() === d.intro.trim(), "소개글");
    }
  }

  if (todo("delivery")) {
    await open("메뉴·글·동영상 관리", "블로그씨 질문");
    if (dry) await box(page, "배달중지");
    else await setBox(page, "배달중지", true);
    await save("delivery", "확인");
    if (!dry) {
      await open("메뉴·글·동영상 관리", "블로그씨 질문");
      confirm(await (await box(page, "배달중지")).on(), "배달중지");
    }
  }

  if (todo("layout")) {
    await open("꾸미기 설정", "레이아웃·위젯 설정");
    for (const m of OFF_MENUS) dry ? await box(page, m) : await setBox(page, m, false);
    if (!dry) {
      // The first picture of the list is 왼쪽 사이드바 2단; homepage keeps the single column a new blog starts with.
      if (d.layout === "left2") {
        await (await locate(page, (f) => f.locator('[class*="layout" i] li a, [class*="layout" i] li img, [class*="layout" i] li input[type="radio"]'), "레이아웃 목록")).click({ delay: 70 });
        await pause(page);
      }
      await tap(page, "중앙");
      await tap(page, "넓게");
    }
    await save("layout", "적용");
    if (!dry) {
      await open("꾸미기 설정", "레이아웃·위젯 설정");
      for (const m of OFF_MENUS) confirm(!(await (await box(page, m)).on()), m);
    }
  }

  if (todo("skin") && d.background) {
    await open("꾸미기 설정", "세부 디자인 설정");
    await tap(page, "스킨배경");
    await tap(page, "직접등록");
    const pick = await locate(page, byText("파일 등록"), "파일 등록");
    if (!dry) await upload(page, pick, d.background);
    await tap(page, "타이틀");
    const height = await locate(page, (f) => f.locator("tr, li, dl, div").filter({ hasText: "영역 높이" }).locator('input[type="text"], input[type="number"], input:not([type])'), "영역 높이 칸");
    if (dry) await box(page, "표시");
    else {
      await setBox(page, "표시", false);
      await height.click({ clickCount: 3 });
      await page.keyboard.type(TITLE_HEIGHT, { delay: 80 });
      await page.keyboard.press("Enter");
      await pause(page);
      if ((await height.inputValue()) !== TITLE_HEIGHT) throw new Stop("영역 높이가 500으로 바뀌지 않았습니다.");
    }
    await save("skin", "적용");
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const acct = accountArg(process.argv);
  const file = process.argv[3], dry = process.argv.includes("--dry-run");
  const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : "";
  if (!file || !fs.existsSync(file) || (only && !PARTS.includes(only))) {
    console.error("사용법: node design.mjs <계정> <설정파일.json> [--dry-run] [--only info|delivery|layout|skin]");
    process.exit(64);
  }
  const { d, errors } = loadDesign(path.resolve(file));
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(10);
  }
  let ctx;
  try {
    ctx = await openProfile(acct, { headless: true });
  } catch {
    console.error(`[${acct}] 다른 네이버 작업이 같은 프로필을 쓰는 중입니다. 잠시 뒤 다시 실행합니다.`);
    process.exit(13);
  }
  const log = (m) => logLine(acct, `[design] ${m}`);
  const shots = path.join(PRIVATE, "design-shots");
  fs.mkdirSync(shots, { recursive: true });
  let code = 0, page;
  const shot = (name) => page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: true }).catch(() => {});
  try {
    const auth = await nidAuth(ctx);
    if (!auth?.ses) throw Object.assign(new Stop("세션이 없습니다. bootstrap.mjs로 첫 로그인을 먼저 합니다."), { code: 2 });
    if (!auth.persistent) throw Object.assign(new Stop("세션이 영속이 아닙니다. 오늘은 멈추고 내일 다시 로그인합니다."), { code: 3 });
    page = ctx.pages()[0] || (await ctx.newPage());
    page.on("dialog", (x) => (/적용|저장|등록|변경/.test(x.message()) ? x.accept() : x.dismiss()).catch(() => {}));
    const meta = readMeta(acct);
    let id = meta.blogId;
    if (!id) {
      await page.goto("https://blog.naver.com/MyBlog.naver", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(2500);
      id = (page.url().match(/[?&]blogId=([\w-]+)/) || page.url().match(/blog\.naver\.com\/([\w-]+)(?:[/?#]|$)/) || [])[1];
      if (!id || /MyBlog|nidlogin/.test(page.url())) throw new Stop("블로그 아이디를 확인하지 못했습니다. 블로그를 먼저 만듭니다.");
      writeMeta(acct, { ...meta, blogId: id });
    }
    await applyDesign({ ctx, page, admin: `https://admin.blog.naver.com/${id}`, d, dry, only, shot, log });
    console.log(dry ? `[점검 완료] 모든 화면을 찾았습니다. 바꾼 것은 없습니다 · ${shots}` : `[블로그 꾸미기 완료] https://blog.naver.com/${id} · 화면 기록 ${shots}`);
  } catch (e) {
    if (page) await shot("stopped");
    code = e.code && Number.isInteger(e.code) ? e.code : 12;
    log(`STOP ${code} ${e.message.split("\n")[0]}`);
    console.error(`[멈춤] ${e.message.split("\n")[0]}${page ? ` · 화면 기록 ${path.join(shots, "stopped.png")}` : ""}`);
  } finally {
    await ctx.close();
  }
  process.exit(code);
}
