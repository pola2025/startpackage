// Ad analysis in the fixed "morning report" form. Read-only: it never turns ads on or off and never reads lead contents.
//   node report.mjs               → whole ad account
//   node report.mjs <광고폴더>     → only the campaign made from that folder
// Reports yesterday (a closed day) against the 7 days before it. When ads only started today, it reports today so far.
// Writes C:\bas_mkt\reports\ad-report-<날짜>.html and prints the same text.
// Exit codes: 0 ok · 2 token/accounts missing · 11 API error · 21 no campaign in that folder · 22 nothing spent in the last 9 days · 64 usage
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, GRAPH, KEYS, readEnv, makeApi } from "./lib.mjs";
import { errCode, errMsg, esc, money, readState } from "./ads.mjs";
import { kstDay } from "./threads.mjs";

const FIELDS = "spend,impressions,inline_link_clicks,actions";
const num = (v) => Number(v || 0);
const count = (n) => n.toLocaleString("ko-KR");
const shift = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

// Instant-form leads are "onsite_conversion.lead_grouped"; "lead" is the total that already contains them, so the two are never added.
export function metrics(r = {}) {
  const act = (t) => r.actions?.find((a) => a.action_type === t)?.value;
  return { spend: num(r.spend), imp: num(r.impressions), clicks: num(r.inline_link_clicks), leads: num(act("onsite_conversion.lead_grouped") ?? act("lead")) };
}
const total = (rows) => {
  const t = { spend: 0, imp: 0, clicks: 0, leads: 0 };
  for (const r of rows) for (const k in t) t[k] += r[k];
  return { ...t, cpl: t.leads ? t.spend / t.leads : null, cpc: t.clicks ? t.spend / t.clicks : null };
};
const change = (a, b) => (b > 0 && a !== null ? Math.round((a / b - 1) * 100) : null);
const pct = (n) => (n === null ? "비교 불가" : `${n > 0 ? "+" : ""}${n}%`);

/* ---------- the report: one headline, yesterday, 7-day flow, ads, one thing to check ---------- */
// days: newest first, days[0] is the reported day, 8 in all. A day without delivery is all zeros.
// ads: [{ id, name, paused, days: [same order as days] }]
export function build({ days, ads, won, live = false }) {
  const cost = (v) => (v === null ? "계산 안 됨" : won(v));
  const d = total(days.slice(0, 1)), prev = total(days.slice(1, 2));
  const ran = days.slice(1, 8).filter((r) => r.spend > 0);
  const week = ran.length >= 3 ? total(ran) : null; // fewer than 3 days is too little to call an average
  const base = `${ran.length === 7 ? "직전 7일" : `최근 광고가 나간 ${ran.length}일`} 평균`;
  const avgClicks = week && week.clicks / ran.length;
  const every = (from, n) => (days.slice(from, from + n).every((r) => r.spend > 0) ? total(days.slice(from, from + n)) : null);
  const word = live ? "오늘" : "어제";
  let title, action;
  if (!d.spend && !d.imp) {
    title = `${word} 나간 광고가 없습니다`;
    action = "일부러 끈 것이 아니면 '광고 상태 알려 줘'라고 물어보세요.";
  } else if (live) {
    title = `오늘 시작 · 접수 ${d.leads}건 · 클릭 ${count(d.clicks)}건`;
    action = "아직 하루가 끝나지 않았습니다. 내일 다시 분석하면 더 정확합니다.";
  } else if (!d.clicks) {
    title = "클릭 0건";
    action = "광고가 보인 횟수부터 확인하세요. 횟수가 충분한데도 클릭이 없으면 첫 화면 문구를 바꿔 새 광고를 만듭니다.";
  } else if (!d.leads) {
    title = `클릭 ${count(d.clicks)}건 · 접수 0건`;
    action = "하루 0건만으로 광고를 끄기에는 이릅니다. 며칠 이어지면 광고 문구와 입력폼 질문이 서로 맞는지 확인하세요.";
  } else if (week?.cpl && d.cpl > week.cpl * 1.3) {
    title = `접수 1건당 비용이 ${base}보다 ${change(d.cpl, week.cpl)}% 올랐습니다`;
    action = d.cpc && week.cpc && d.cpc > week.cpc * 1.2 ? "클릭 1건당 비용이 올랐습니다. 돈을 많이 쓴 광고부터 새 이미지나 영상을 준비하세요." : "클릭한 뒤 입력폼을 끝까지 채우지 않는 사람이 늘었는지 질문 수를 확인하세요.";
  } else if (week && d.clicks < avgClicks * 0.7) {
    title = `클릭이 ${base}보다 ${-change(d.clicks, avgClicks)}% 줄었습니다`;
    action = d.spend < (week.spend / ran.length) * 0.75 ? "광고비도 줄었습니다. 예산을 바꿨거나 중간에 끈 적이 있는지 먼저 확인하세요." : "광고별 클릭을 비교하고, 클릭이 줄어든 광고는 새 이미지나 영상을 준비하세요.";
  } else if (week?.cpl && d.leads >= 2 && d.cpl < week.cpl * 0.75) {
    title = `접수 1건당 비용이 ${base}보다 ${-change(d.cpl, week.cpl)}% 내렸습니다`;
    action = "좋은 흐름입니다. 광고를 건드리지 말고 내일도 이어지는지 확인하세요.";
  } else {
    title = `접수 ${d.leads}건 · 1건당 ${cost(d.cpl)}`;
    action = "지금처럼 두고 최근 3일 흐름과 비교하세요.";
  }

  const hero = [`광고비 ${won(d.spend)} · 보인 횟수 ${count(d.imp)}회 · 클릭 ${count(d.clicks)}건`, `접수 ${d.leads}건 · 접수 1건당 ${cost(d.cpl)}`];
  const flow = [];
  if (!live) {
    if (prev.spend) flow.push(`전날 대비 · 광고비 ${pct(change(d.spend, prev.spend))} · 보인 횟수 ${pct(change(d.imp, prev.imp))} · 클릭 ${pct(change(d.clicks, prev.clicks))} · 접수 ${prev.leads}건에서 ${d.leads}건`);
    flow.push(week ? `${base} · 하루 접수 ${(week.leads / ran.length).toFixed(1)}건 · 접수 1건당 ${cost(week.cpl)} · 클릭 1건당 ${cost(week.cpc)} (이번 ${cost(d.cpc)})` : "비교할 날이 아직 3일이 안 되어 평균은 보여 드리지 않습니다.");
    const recent = every(0, 3), before = every(3, 3);
    if (recent && before) flow.push(`직전 3일과 최근 3일 · 접수 ${before.leads}건에서 ${recent.leads}건 · 1건당 ${cost(before.cpl)}에서 ${cost(recent.cpl)}`);
    if (new Date(`${days[0].date}T00:00:00Z`).getUTCDay() === 0 && every(0, 7)) {
      const end = every(0, 2), mid = every(2, 5);
      flow.push(`주말과 평일 · 주말 하루 ${(end.leads / 2).toFixed(1)}건(1건당 ${cost(end.cpl)}) · 평일 하루 ${(mid.leads / 5).toFixed(1)}건(1건당 ${cost(mid.cpl)})`);
    }
  }

  const adLines = [];
  const on = ads.filter((a) => a.days[0].spend > 0).sort((a, b) => b.days[0].spend - a.days[0].spend);
  if (on[0]) adLines.push(`가장 많이 쓴 광고 · ${on[0].name} ${won(on[0].days[0].spend)} · 클릭 ${count(on[0].days[0].clicks)}건 · 접수 ${on[0].days[0].leads}건`);
  if (!live) {
    const fresh = on.filter((a) => a.days.slice(1).every((r) => !r.spend));
    if (fresh.length) adLines.push(`새로 나간 광고 · ${fresh.slice(0, 3).map((a) => `${a.name} ${won(a.days[0].spend)}`).join(" / ")}`);
    for (const a of on.filter((x) => !x.paused && x.days[1].spend && x.days[2].spend && x.days.slice(3).every((r) => !r.spend)).slice(0, 2)) {
      const three = total(a.days.slice(0, 3));
      adLines.push(`3일째 나간 광고 · ${a.name} ${won(three.spend)} · 접수 ${three.leads}건. 계속 둘지 정하기 좋은 때입니다.`);
    }
  }
  const off = on.filter((a) => a.paused);
  if (off.length) adLines.push(`지금은 꺼진 광고 · ${off.slice(0, 3).map((a) => a.name).join(", ")}`);
  return { date: days[0].date, live, title, action, hero, flow, adLines, chart: days.slice(0, 7).reverse() };
}

const NOTE = "접수는 Meta가 센 입력폼 제출 수라서 홈페이지 상담신청 건수와 조금 다를 수 있습니다.";
export function reportHtml(m, name) {
  const high = Math.max(1, ...m.chart.map((r) => r.leads));
  const bars = m.chart.map((r) => `<div class="bar"><b>${r.leads}건</b><i style="height:${Math.max(r.leads ? 6 : 2, Math.round((114 * r.leads) / high))}px"></i><small>${r.date.slice(5).replace("-", "/")}</small></div>`).join("");
  const lines = (a) => a.map((l) => `<p>${esc(l)}</p>`).join("");
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>광고 분석 ${m.date}</title><style>
*{box-sizing:border-box}body{margin:0;background:#edf1ed;color:#153831;font:21px/1.54 "Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere;letter-spacing:-.03em}
main{background:#fffef9;max-width:960px;margin:auto;padding:36px 46px}header{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-weight:bold;color:#355c53;font-size:18px;border-bottom:2px solid #164339;padding-bottom:14px}
h1{font-size:36px;margin:22px 0 14px;line-height:1.35;text-wrap:balance}h2{font-size:24px;margin:22px 0 8px}p{margin:6px 0}
.hero{background:#113e36;color:#fff;border-radius:14px;padding:15px 22px}.hero p:first-child{color:#bff0d9;font-weight:bold}
.plot{display:flex;height:194px;gap:8px;align-items:end;margin:4px 0 17px;border-bottom:1px solid #ccdad0;padding-bottom:8px}.bar{display:flex;flex-direction:column;align-items:center;justify-content:end;flex:1;font-size:19px}
i{background:#82aa9d;width:68%;margin:5px 0;border-radius:6px 6px 0 0}.bar:last-child i{background:#00745c}.bar:last-child b{color:#00644f}
section{padding:13px 20px;border-radius:13px;background:#ecf4ef}aside{background:#fbefdf;color:#733e22;padding:14px 20px;border-radius:12px;margin:18px 0 14px}.note{font-size:17px;color:#52675f}
@media(max-width:650px){main{padding:20px 16px}body{font-size:15px}h1{font-size:23px}h2{font-size:19px}.bar,.note,header{font-size:13px}.plot{gap:3px}}
</style></head><body><main>
<header><span>${esc(name)} / Meta 광고 분석</span><span>${m.date} ${m.live ? "진행 중" : "마감"}</span></header>
<h1>${esc(m.title)}</h1><div class="hero">${lines(m.hero)}</div>
<h2>최근 7일 접수</h2><div class="plot">${bars}</div>
${m.flow.length ? `<section>${lines(m.flow)}</section>` : ""}
${m.adLines.length ? `<h2>광고별 변화</h2>${lines(m.adLines)}` : ""}
<aside><b>오늘 점검</b> &nbsp; ${esc(m.action)}</aside><p class="note">${NOTE}</p>
</main></body></html>`;
}

/* ---------- run ---------- */
export async function analyze({ api, env, accounts, dir = "", root = ROOT, today = kstDay() }) {
  const token = env[KEYS.meta], acc = accounts?.adAccount;
  if (!token || !acc?.id) return { code: 2, msg: "토큰이나 광고 계정 정보가 없습니다. node check.mjs와 node ads.mjs check를 먼저 실행합니다." };
  const state = dir ? readState(dir) : {};
  if (dir && !state.campaignId) return { code: 21, msg: "이 폴더로 만든 광고가 없습니다." };
  const target = `${GRAPH}/${state.campaignId || acc.id}`;
  const won = (v) => money(acc.currency, acc.currency === "KRW" ? Math.round(v) : v.toFixed(2));
  const read = async (fields, params = {}) =>
    // shortcut: one page of 500 rows = 55 ads over 9 days, follow paging.next when an account runs more
    (await api("GET", `${target}/insights`, { token, params: { fields, time_range: { since: shift(today, -8), until: today }, time_increment: "1", limit: "500", ...params } })).data || [];
  try {
    const rows = await read(FIELDS);
    const spentOn = (day) => rows.some((r) => r.date_start === day && num(r.spend) > 0);
    if (!rows.some((r) => num(r.spend) > 0)) return { code: 22, msg: "[광고 분석] 최근 9일 동안 쓴 광고비가 없습니다. 광고가 꺼져 있거나 검토 중인지 확인합니다." };
    const live = spentOn(today) && !rows.some((r) => r.date_start !== today && num(r.spend) > 0);
    const dates = Array.from({ length: 8 }, (_, i) => shift(today, (live ? 0 : -1) - i));
    const byDay = (list) => dates.map((date) => ({ date, ...metrics(list.find((r) => r.date_start === date)) }));
    let ads = [], warn = "";
    // The ad lines are extra: when Meta refuses them, the main report still comes out.
    try {
      const adRows = await read(`${FIELDS},ad_id,ad_name`, { level: "ad" });
      const status = new Map(((await api("GET", `${target}/ads`, { token, params: { fields: "effective_status", limit: "500" } })).data || []).map((a) => [a.id, a.effective_status]));
      ads = [...new Set(adRows.map((r) => r.ad_id))].map((id) => {
        const own = adRows.filter((r) => r.ad_id === id);
        return { id, name: own.at(-1).ad_name, paused: /PAUSED$/.test(status.get(id) || ""), days: byDay(own) };
      });
    } catch (e) {
      warn = `⚠ 광고별 변화를 읽지 못했습니다: ${errMsg(e)}`;
    }
    const m = build({ days: byDay(rows), ads, won, live });
    const name = dir ? path.basename(dir) : acc.name;
    const file = path.join(root, "reports", `ad-report-${m.date.replace(/-/g, "")}${dir ? `-${name}` : ""}.html`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, reportHtml(m, name));
    const msg = [`[광고 분석] ${name} · ${m.date} ${live ? "진행 중" : "마감"}`, m.title, ...m.hero, ...m.flow, ...m.adLines, `오늘 점검 · ${m.action}`, warn, `보고서: ${file}`].filter(Boolean).join("\n");
    return { code: 0, file, msg };
  } catch (e) {
    return { code: errCode(e), msg: `광고 통계를 읽지 못했습니다: ${errMsg(e)}` };
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const args = process.argv.slice(2);
  if (args.length > 1 || args[0]?.startsWith("--")) {
    console.error("사용법: node report.mjs [광고폴더]");
    process.exit(64);
  }
  const accFile = path.join(ROOT, ".private", "meta-accounts.json");
  const accounts = fs.existsSync(accFile) ? JSON.parse(fs.readFileSync(accFile, "utf8")) : null;
  const r = await analyze({ api: makeApi(), env: readEnv(), accounts, dir: args[0] ? path.resolve(args[0]) : "" });
  console.log(r.msg);
  process.exit(r.code);
}
