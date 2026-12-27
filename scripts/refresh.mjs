// GenRank API 에서 새 주의 답을 읽어 data/answers.json 을 갱신한다.
// 실행: GENRANK_API_KEY=... node scripts/refresh.mjs   (새 주가 없으면 1건만 부르고 끝난다)
// 답 원문은 저장하지 않는다. 어느 주, 어느 질문, 어느 AI 의 답에 어떤 이름과 크기가 있었는지만 남긴다.
import fs from "fs";
import { namesIn } from "./count.mjs";
import { answersTo, questionsOf, wait } from "../api/genrank.mjs"; // GenRank.com API 호출
const read = f => JSON.parse(fs.readFileSync(new URL("../data/" + f, import.meta.url)));
const models = read("dimensions.json").models, qs = read("questions.json"), db = read("answers.json");
const rows = [], text = {}; let week = null;
for (const q of qs) {
  const j = await answersTo(q.slug);
  if (!week) {
    week = j.week_start;
    if (week <= db.weeks[0]) { console.log("새 측정 주 없음:", week); process.exit(0); }
  }
  if (j.week_start !== week) throw new Error(`측정 주가 섞임: ${q.slug} ${j.week_start}`);
  text[q.slug] = j.question.text;
  for (const r of j.responses) if (r.status === "ok" && r.response_text)
    rows.push({ w: week, q: q.slug, m: r.model_id, n: namesIn(r.response_text, models) });
  await wait(6500); // 분당 10건 한도
}
for (const key of new Set(qs.map(q => q.cat))) { // 측정이 끝난 질문이 있으면 기록에 남긴다
  const on = (await questionsOf(key)).questions.filter(x => x.status === "active").map(x => x.slug);
  for (const q of qs) if (q.cat === key && !on.includes(q.slug)) console.warn("더 측정하지 않는 질문:", q.slug);
  await wait(6500);
}
db.weeks = [week, ...db.weeks].slice(0, 4);
db.text = { ...db.text, ...text };
db.rows = [...rows, ...db.rows].filter(r => db.weeks.includes(r.w));
fs.writeFileSync(new URL("../data/answers.json", import.meta.url), JSON.stringify(db).replace(/\{"w"/g, '\n{"w"') + "\n");
console.log("갱신:", week, rows.length + "편");
