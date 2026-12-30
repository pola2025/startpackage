import { readFileSync } from "node:fs";
import path from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const course = "private/education-course";
const preview = "docs/education/chapter-11-safety/보기.html";
const read = (file: string) => readFileSync(file, "utf8");
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");

function loadDeck(file: string, hash: string) {
  const doc = parse(read(file));
  const window = { scrollTo() {} };
  const location = { hash, pathname: "/" + file };
  const history = { replaceState: (_state: unknown, _title: string, url: string) => { location.hash = url; } };
  const context = {
    document: doc, window, location, history, MutationObserver, clearTimeout,
    addEventListener() {}, setTimeout() {},
  };
  for (const script of doc.querySelectorAll<HTMLScriptElement>("script[src]")) {
    const source = path.resolve(path.dirname(file), script.getAttribute("src")!);
    runInNewContext(read(source), context, { filename: source });
  }
  return doc;
}

describe("11장 해킹과 스미싱 사례", () => {
  it("책자 3~28쪽에 사례가 나오고 29~30쪽에서 토큰을 연결한다", () => {
    const doc = loadDeck(course + "/chapter-08h-ads.html", "#/3");
    const next = doc.querySelector<HTMLButtonElement>("#next")!;
    expect(doc.querySelector("#total")?.textContent).toBe("39");
    const slides = Array.from(doc.querySelectorAll(".slide"));
    expect(slides).toHaveLength(39);
    expect(slides.slice(2, 28).every((slide) => slide.classList.contains("safety"))).toBe(true);
    expect(slides[28].textContent).toContain("토큰은 비밀번호와 같습니다. 메신저와 메일로 달라고 하면 주지 않습니다.");
    expect(slides[29].querySelector("[data-copy]")).not.toBeNull();
    expect(slides[31].textContent).toContain("이걸로 광고 설정해 줘");
    expect(doc.querySelector("#current")?.textContent).toBe("03");
    next.click();
    expect(doc.querySelector("#current")?.textContent).toBe("04");
  });

  it("차례의 11장 링크가 전체 쪽수 안에 있고 토큰 쪽으로 이어진다", () => {
    const nav = read(course + "/assets/chapter-navigation.js");
    const pages = Array.from(nav.matchAll(/chapter-08h-ads\.html#\/(\d+)/g), (match) => Number(match[1]));
    expect(pages.length).toBeGreaterThan(20);
    expect(Math.max(...pages)).toBeLessThanOrEqual(39);
    expect(nav).toMatch(/title:'토큰 붙여넣기'[^}]*#\/30'/);
    expect(nav).toMatch(/title:'해킹과 스미싱 사례'[^}]*#\/3'/);
    expect(nav).toMatch(/title:'파일로 광고 만들기'[^}]*#\/32'/);
    expect(read(course + "/meta-training-chapters.html")).toContain('"chapter-08h-ads.html":39');
  });

  it("추가분 보기에서 원래 번호로 이동하며 양쪽 끝에서 멈춘다", () => {
    const doc = loadDeck(preview, "#/3");
    const prev = doc.querySelector<HTMLButtonElement>("#prev")!;
    const next = doc.querySelector<HTMLButtonElement>("#next")!;
    expect(doc.querySelectorAll(".slide")).toHaveLength(26);
    expect(doc.querySelector("#total")?.textContent).toBe("39");
    expect(doc.querySelector("#current")?.textContent).toBe("03");
    expect(prev.disabled).toBe(true);
    for (let i = 0; i < 26; i++) next.click();
    expect(doc.querySelector("#current")?.textContent).toBe("28");
    expect(next.disabled).toBe(true);
  });

  it("사기 화면마다 화면 틀 바깥에 표식이 있고 화면 안에는 누를 것이 없다", () => {
    const doc = loadDeck(preview, "#/3");
    const scams = doc.querySelectorAll(".sf.phone, .sf.mail");
    expect(scams).toHaveLength(21);
    expect(doc.querySelectorAll(".sf")).toHaveLength(24);
    for (const scam of scams) expect(scam.querySelector(".sf-tag > .safe-warning")?.textContent).toBe("사기 예시");
    for (const box of doc.querySelectorAll(".sf-box")) {
      expect(box.querySelector(".sf-tag, .safe-warning")).toBeNull();
      expect(box.querySelector("a, button, input, form, iframe, [href], [onclick], [data-go], [tabindex]")).toBeNull();
    }
  });

  it("주소는 가리거나 .example 만 쓰고 우리 정보를 넣지 않는다", () => {
    const doc = loadDeck(preview, "#/3");
    for (const box of doc.querySelectorAll(".sf.phone .sf-box, .sf.mail .sf-box")) {
      for (const hidden of box.querySelectorAll(".sf-blur")) {
        expect(hidden.textContent).toContain("·");
        hidden.remove();
      }
      const text = box.textContent!;
      for (const [, host] of text.matchAll(/(?:https?:\/\/|@)([\w-]+(?:\.[\w-]+)+)/g)) expect(host).toMatch(/^my-company\.example/);
      expect(text).not.toMatch(/polarad|mkt@|01\d-?\d{3,4}-?\d{4}/i);
    }
  });

  it("알려진 수법으로 만든 화면에는 연도를 적지 않는다", () => {
    const doc = loadDeck(preview, "#/3");
    const known = Array.from(doc.querySelectorAll(".sf")).filter((box) => box.querySelector(".sf-tag")?.textContent?.includes("알려진 수법"));
    expect(known).toHaveLength(8);
    for (const box of known) expect(box.querySelector(".sf-box")?.textContent).not.toMatch(/20\d\d년/);
  });

  it("두 쪽으로 나눈 메일은 틀 크기와 제목이 같고 둘째 쪽만 아래로 내린다", () => {
    const doc = loadDeck(preview, "#/3");
    const slides = Array.from(doc.querySelectorAll(".slide"));
    for (const page of [11, 13, 15, 17, 20]) {
      const [top, below] = [slides[page - 3], slides[page - 2]];
      const subject = top.querySelector(".gm-subject h2")!.textContent!;
      expect(below.querySelector(".gm-subject h2")?.textContent).toBe(subject);
      expect(below.querySelector(".sf-tag")?.textContent).toContain(subject);
      expect(below.querySelector(".sf")?.getAttribute("style")).toBe(top.querySelector(".sf")?.getAttribute("style"));
      expect(top.querySelector<HTMLElement>(".gm-scroll")?.dataset.scroll).toBe("0");
      expect(Number(below.querySelector<HTMLElement>(".gm-scroll")?.dataset.scroll)).toBeGreaterThan(0);
    }
  });

  it("화면 위 번호 점과 옆 설명의 개수가 같다", () => {
    const doc = loadDeck(preview, "#/3");
    for (const slide of doc.querySelectorAll(".slide")) {
      if (!slide.querySelector(".sf")) continue;
      const pins = Array.from(slide.querySelectorAll(".sf-box .sf-pin"), (pin) => Number(pin.textContent)).sort();
      expect(pins).toEqual(Array.from(slide.querySelectorAll(".sf-legend > li"), (_, i) => i + 1));
    }
  });
});
