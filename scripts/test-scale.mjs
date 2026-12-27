// mm 계산 검산. 실행: node scripts/test-scale.mjs
import assert from "assert"; import fs from "fs";
import { fromCard, toPx, CARD_H, CARD_W, scaleOf } from "../js/scale.js"; import { IPHONES } from "../js/iphone.js"; import { caseShape, side } from "../js/draw.js"; import { namesIn } from "./count.mjs";
const D = JSON.parse(fs.readFileSync(new URL("../data/dimensions.json", import.meta.url)));
for (const px of [280, 326, 341.5]) { // 카드 짧은 변이 px 로 재어진 화면
  const k = fromCard(px);
  assert(Math.abs(toPx(CARD_H, k) - px) < 1e-9);
  assert(Math.abs(toPx(CARD_W, k) / px - 85.60 / 53.98) < 1e-9);
  for (const m of D.models) for (const v of m.v) assert(Math.abs(toPx(v.w, k) / px - v.w / 53.98) < 1e-9);
}
for (const m of D.models) for (const v of m.v) { // 그림의 가로가 공식 치수와 같은가
  const s = caseShape(v, m.shape), c = s.match(/circle r="([\d.]+)"/), r = s.match(/width="([\d.]+)" height="([\d.]+)"/);
  assert(Math.abs((c ? c[1] * 2 : +r[1]) - v.w) < .02, m.key); if (r) assert(Math.abs(r[2] - (v.h || v.w)) < .02, m.key);
  if (v.t) { const xs = [...side(v, m.shape).matchAll(/[ML](-?[\d.]+) /g)].map(x => +x[1]); assert(Math.abs(Math.min(...xs) + v.t / 2) < .02, m.key + " 두께"); }
  assert(/^https:\/\//.test(v.url)); assert(v.h ? ["lug", "case"].includes(v.hk) : !v.hk, m.key); if (v.hk === "lug") assert(/lug|러그/i.test(v.hs)); if (v.won) assert(/^https:/.test(v.wonUrl));
}
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)", AN = "Mozilla/5.0 (Linux; Android 16) Mobile";
for (const [key, x] of Object.entries(IPHONES)) { // 사양의 픽셀 수가 pt x 배율과 맞고, 화면 폭 mm 가 ppi 로 잰 값과 같은가
  const [, a, b, d] = key.match(/(\d+)x(\d+)@(\d)/).map(Number); assert.deepEqual([a * d, b * d], x.px);
  const s = scaleOf(null, UA, a, b, d, a); assert(s.sure && Math.abs(a / s.k - x.px[0] / x.ppi * 25.4) < 1e-9);
}
assert(!scaleOf(null, UA, 375, 812, 3, 375).sure); assert(!scaleOf(null, UA, 390, 844, 3, 340).sure); assert(!scaleOf(null, AN, 360, 780, 3, 360).sure); // 정해지지 않으면 카드부터
assert.deepEqual(scaleOf(6.2, AN, 360, 780, 3, 360), { k: 6.2, sure: true, by: "card" });
const one = t => namesIn(t, D.models);
assert.deepEqual(one("티쏘 PRX 쿼츠 40mm가 좋아요").prx, ["40"]);
assert.deepEqual(one("티쏘 PRX는 일체형입니다. 100m 방수, 80시간").prx, []);
assert.deepEqual(one("PRX 35를 보세요").prx, ["35"]);
console.log("통과:", D.models.reduce((n, m) => n + m.v.length, 0), "크기");
