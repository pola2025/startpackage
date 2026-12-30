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
  it("책자 3~13쪽에 사례가 나오고 14~15쪽에서 토큰을 연결한다", () => {
    const doc = loadDeck(course + "/chapter-08h-ads.html", "#/3");
    const next = doc.querySelector<HTMLButtonElement>("#next")!;
    expect(doc.querySelector("#total")?.textContent).toBe("24");
    const slides = Array.from(doc.querySelectorAll(".slide"));
    expect(slides).toHaveLength(24);
    expect(slides.slice(2, 13).every((slide) => slide.classList.contains("safety"))).toBe(true);
    expect(slides[13].textContent).toContain("토큰은 비밀번호와 같습니다. 메신저와 메일로 달라고 하면 주지 않습니다.");
    expect(slides[14].querySelector("[data-copy]")).not.toBeNull();
    expect(slides[16].textContent).toContain("이걸로 광고 설정해 줘");
    expect(doc.querySelector("#current")?.textContent).toBe("03");
    next.click();
    expect(doc.querySelector("#current")?.textContent).toBe("04");
  });

  it("추가분 보기에서 원래 번호로 이동하며 양쪽 끝에서 멈춘다", () => {
    const doc = loadDeck(preview, "#/3");
    const prev = doc.querySelector<HTMLButtonElement>("#prev")!;
    const next = doc.querySelector<HTMLButtonElement>("#next")!;
    expect(doc.querySelectorAll(".slide")).toHaveLength(11);
    expect(doc.querySelector("#current")?.textContent).toBe("03");
    expect(prev.disabled).toBe(true);
    for (let i = 0; i < 11; i++) next.click();
    expect(doc.querySelector("#current")?.textContent).toBe("13");
    expect(next.disabled).toBe(true);
  });

  it("모든 사기 화면에 표식을 붙이고 주소와 단추를 작동시키지 않는다", () => {
    const doc = loadDeck(preview, "#/3");
    const examples = doc.querySelectorAll(".safe-phone, .safe-mail");
    expect(examples).toHaveLength(12);
    for (const example of examples) {
      expect(example.querySelector(".safe-warning")?.textContent).toBe("사기 예시");
      expect(example.querySelector("a, button, input, form, iframe, [onclick], [tabindex]")).toBeNull();
      for (const address of example.querySelectorAll(".safe-address")) {
        if (address.textContent?.includes("@")) expect(address.textContent).toMatch(/@notice\.invalid$/);
        else expect(address.textContent).toMatch(/\.invalid(?:\/|$)/);
      }
    }
  });
});
