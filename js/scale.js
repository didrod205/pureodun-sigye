// 화면의 px 과 실제 mm 를 잇는 계산. 카드 짧은 변 53.98 mm (ISO/IEC 7810 ID-1) 로 맞춘다.
export const CARD_W = 85.60, CARD_H = 53.98;
export function guess(ua, dpr) { // 맞추기 전의 추정. 화면에는 늘 '추정 크기'라고 적는다.
  if (/iPhone/.test(ua)) return (dpr >= 3 ? 460 / 3 : 326 / 2) / 25.4;
  if (/Android|Mobile/.test(ua) || (typeof innerWidth === "number" && innerWidth <= 480)) return 160 / 25.4;
  return 96 / 25.4;
}
export const fromCard = px => px / CARD_H;      // 카드 짧은 변이 px 일 때 1 mm 의 px
export const toPx = (mm, pxPerMm) => mm * pxPerMm;
export const r1 = n => Math.round(n * 10) / 10;
