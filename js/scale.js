// 화면의 px 과 실제 mm 를 잇는 계산.
// 1) 카드 짧은 변 53.98 mm (ISO/IEC 7810 ID-1) 로 맞춘 값이 있으면 그것을 쓴다.
// 2) 없으면 애플 공식 사양으로 한 가지로 정해지는 아이폰만 바로 맞춘다(iphone.js).
// 3) 나머지는 어림(sure: false)이고, 화면은 카드 맞추기부터 시작하며 mm 차이를 말하지 않는다.
import { IPHONES } from "./iphone.js";
export const CARD_W = 85.60, CARD_H = 53.98;
export function fromSpec(ua, sw, sh, dpr, innerW) {
  if (!/iPhone/.test(ua)) return null;
  const a = Math.min(sw, sh), b = Math.max(sw, sh), x = IPHONES[`${a}x${b}@${dpr}`];
  if (!x || (innerW && innerW !== a && innerW !== b)) return null; // 브라우저에서 쪽을 확대했으면 정해지지 않는다
  return x.ppi / dpr / 25.4;
}
export const rough = (ua, w) => (/Android|Mobile|iPhone/.test(ua) || w <= 480 ? 160 : 96) / 25.4;
export function scaleOf(saved, ua, sw, sh, dpr, innerW) {
  if (saved > 0) return { k: saved, sure: true, by: "card" };
  const s = fromSpec(ua, sw, sh, dpr, innerW);
  return s ? { k: s, sure: true, by: "spec" } : { k: rough(ua, innerW), sure: false, by: "rough" };
}
export const fromCard = px => px / CARD_H;      // 카드 짧은 변이 px 일 때 1 mm 의 px
export const toPx = (mm, pxPerMm) => mm * pxPerMm;
export const r1 = n => Math.round(n * 10) / 10;
