// GenRank API 에서 새 주의 답을 읽어 data/answers.json 을 갱신한다.
// 실행: GENRANK_API_KEY=... node scripts/refresh.mjs   (새 주가 없으면 1건만 부르고 끝난다)
// 답 원문은 저장하지 않는다. 어느 주, 어느 질문, 어느 AI 의 답에 어떤 이름과 크기가 있었는지만 남긴다.
import fs from "fs";
import { namesIn } from "./count.mjs";
const API = "https://www.genrank.com/api/v2", KEY = process.env.GENRANK_API_KEY;
if (!KEY) { console.error("GENRANK_API_KEY 가 없습니다."); process.exit(1); }
const read = f => JSON.parse(fs.readFileSync(new URL("../data/" + f, import.meta.url)));
const models = read("dimensions.json").models, qs = read("questions.json"), db = read("answers.json");
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(slug) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`${API}/questions/${slug}/results?language=ko`, { headers: { Authorization: "Bearer " + KEY } });
    if (r.ok) return r.json();
    if (r.status !== 429 && r.status !== 503) throw new Error(`${slug} ${r.status}`);
    await sleep(((+r.headers.get("retry-after") || 30) + 1) * 1000);
  }
  throw new Error(slug + " 네 번 실패");
}
const rows = [], text = {}; let week = null;
for (const q of qs) {
  const j = await get(q.slug);
  if (!week) {
    week = j.week_start;
    if (week <= db.weeks[0]) { console.log("새 측정 주 없음:", week); process.exit(0); }
  }
  if (j.week_start !== week) throw new Error(`측정 주가 섞임: ${q.slug} ${j.week_start}`);
  text[q.slug] = j.question.text;
  for (const r of j.responses) if (r.status === "ok" && r.response_text)
    rows.push({ w: week, q: q.slug, m: r.model_id, n: namesIn(r.response_text, models) });
  await sleep(6500); // 분당 10건 한도
}
db.weeks = [week, ...db.weeks].slice(0, 4);
db.text = { ...db.text, ...text };
db.rows = [...rows, ...db.rows].filter(r => db.weeks.includes(r.w));
fs.writeFileSync(new URL("../data/answers.json", import.meta.url), JSON.stringify(db).replace(/\{"w"/g, '\n{"w"') + "\n");
console.log("갱신:", week, rows.length + "편");
