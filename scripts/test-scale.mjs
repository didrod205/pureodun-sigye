// mm 계산 검산. 실행: node scripts/test-scale.mjs
import assert from "assert"; import fs from "fs";
import { fromCard, toPx, CARD_H, CARD_W } from "../js/scale.js"; import { caseShape } from "../js/draw.js"; import { namesIn } from "./count.mjs";
const D = JSON.parse(fs.readFileSync(new URL("../data/dimensions.json", import.meta.url)));
for (const px of [280, 326, 341.5]) { // 카드 짧은 변이 px 로 재어진 화면
  const k = fromCard(px);
  assert(Math.abs(toPx(CARD_H, k) - px) < 1e-9);
  assert(Math.abs(toPx(CARD_W, k) / px - 85.60 / 53.98) < 1e-9);
  for (const m of D.models) for (const v of m.v) assert(Math.abs(toPx(v.w, k) / px - v.w / 53.98) < 1e-9);
}
for (const m of D.models) for (const v of m.v) { // 그림의 가로가 공식 치수와 같은가
  const s = caseShape(v, m.shape), c = s.match(/circle r="([\d.]+)"/), r = s.match(/width="([\d.]+)"/), p = s.match(/L([\d.]+) -[\d.]+V/);
  const w = c ? c[1] * 2 : r ? +r[1] : p[1] * 2;
  assert(Math.abs(w - v.w) < .02, m.key); assert(/^https:\/\//.test(v.url));
}
const one = t => namesIn(t, D.models);
assert.deepEqual(one("티쏘 PRX 쿼츠 40mm가 좋아요").prx, ["40"]);
assert.deepEqual(one("티쏘 PRX는 일체형입니다. 100m 방수, 80시간").prx, []);
assert.deepEqual(one("PRX 35를 보세요").prx, ["35"]);
console.log("통과:", D.models.reduce((n, m) => n + m.v.length, 0), "크기");
