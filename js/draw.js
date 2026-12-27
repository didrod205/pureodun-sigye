// 시계 그림. 단위는 mm 그대로다(viewBox 1 = 1 mm). 모양은 단순화한 우리 그림이고 가로, 세로만 공식 치수다.
const f = n => +n.toFixed(2);
export function caseShape(v, shape) {
  const w = v.w, h = v.h || v.w, r = w / 2;
  if (shape === "round") {
    let lugs = "";
    if (v.h && v.h > w + 1) { // 제조사가 러그까지의 세로를 적은 시계만 러그를 그린다
      const x = w * 0.29, lw = w * 0.085, y = v.h / 2;
      for (const sx of [-1, 1]) for (const sy of [-1, 1])
        lugs += `<path d="M${f(sx * (x - lw))} ${f(sy * r * .8)}L${f(sx * (x - lw))} ${f(sy * y)}L${f(sx * (x + lw))} ${f(sy * y)}L${f(sx * (x + lw * 2.6))} ${f(sy * r * .7)}Z"/>`;
    }
    return lugs + `<circle r="${f(r)}"/>`;
  }
  if (shape === "octagon") {
    const c = w * 0.27, y = h / 2;
    return `<path d="M${f(-r + c)} ${f(-y)}H${f(r - c)}L${f(r)} ${f(-y + c)}V${f(y - c)}L${f(r - c)} ${f(y)}H${f(-r + c)}L${f(-r)} ${f(y - c)}V${f(-y + c)}Z"/>`;
  }
  const rx = { rect: w * .1, square: w * .27, cushion: w * .36, pill: w * .48, band: w * .2, tonneau: w * .34 }[shape] ?? 2;
  return `<rect x="${f(-r)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(rx)}"/>`;
}
export function strap(v, shape, len) {
  const h = v.h || v.w, sw = v.w * (["pill", "band"].includes(shape) ? .78 : .5), y0 = h / 2 - v.w * .12;
  return `<path class="strap" d="M${f(-sw / 2)} ${f(-len)}V${f(-y0)}H${f(sw / 2)}V${f(-len)}M${f(-sw / 2)} ${f(len)}V${f(y0)}H${f(sw / 2)}V${f(len)}"/>`;
}
function dial(v, shape) {
  const w = v.w, h = v.h || v.w, round = shape === "round" || shape === "octagon" || shape === "cushion" || shape === "tonneau";
  if (["pill", "band", "square"].includes(shape))
    return `<rect class="thin" x="${f(-w * .4)}" y="${f(-h * .42)}" width="${f(w * .8)}" height="${f(h * .84)}" rx="${f(w * (shape === "pill" ? .38 : .16))}"/>` + hands(w * .3);
  if (round) {
    const r = Math.min(w, h) * .41; let t = `<circle class="thin" r="${f(r)}"/>`;
    for (let i = 0; i < 12; i++) t += `<path class="tick" d="M0 ${f(-r * .95)}V${f(-r * (i % 3 ? .87 : .78))}" transform="rotate(${i * 30})"/>`;
    return t + hands(r * .72);
  }
  const a = w * .39, b = h * .37;
  return `<rect class="thin" x="${f(-a)}" y="${f(-b)}" width="${f(a * 2)}" height="${f(b * 2)}" rx=".8"/><path class="tick" d="M0 ${f(-b * .95)}V${f(-b * .78)}M0 ${f(b * .95)}V${f(b * .78)}M${f(-a * .93)} 0H${f(-a * .72)}M${f(a * .93)} 0H${f(a * .72)}"/>` + hands(a * .8);
}
const hands = l => `<path class="hand" d="M0 0V${f(-l * .62)}" transform="rotate(-54)"/><path class="hand" d="M0 0V${f(-l * .95)}" transform="rotate(58)"/><circle class="pin" r=".7"/>`;
export const watch = (v, shape, len = 60) => strap(v, shape, len) + `<g class="case">${caseShape(v, shape)}</g>` + dial(v, shape);
