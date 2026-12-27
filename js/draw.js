// 시계 그림. 단위는 mm 그대로다(viewBox 1 = 1 mm). 가로, 세로, 두께만 공식 치수이고
// 모양은 특정 제품을 베끼지 않은 우리 그림이다. 원형, 쿠션형, 네모, 스마트워치 네 갈래로만 그린다.
const f = n => +n.toFixed(2);
export const family = s => s === "round" ? "round" : ["tonneau", "octagon", "cushion"].includes(s) ? "cushion" : s === "rect" ? "rect" : "smart";
/* 판과 줄 색, 눈금 모양. 이름마다 정해지는 우리 그림의 색이고 제품 색이 아니다 */
const LOOKS = [["#20242a", "#fff", "#9a6a45", "bar"], ["#223a5e", "#fff", "#30343b", "num"], ["#f3ecdd", "#2a2a2a", "#5a3d2b", "num"], ["#2c4a3e", "#fff", "#b48d64", "dot"], ["#e6e9eb", "#23272c", "#3d434b", "bar"], ["#a9c0cf", "#1e2329", "#6b5444", "bar"]];
const BANDS = ["#30343b", "#cfd4d6", "#53614f", "#bda98f"];
export function lookOf(key, smart) { const n = [...key].reduce((a, c) => (a * 10 + c.charCodeAt(0)) % 9973, 0), l = LOOKS[n % LOOKS.length]; return smart ? ["#161616", "#fff", BANDS[n % 4], "bar"] : l; }
const H = v => v.h || v.w;
export const corner = (v, s) => ({ round: v.w / 2, tonneau: v.w * .36, octagon: v.w * .3, cushion: v.w * .4, rect: v.w * .11, square: v.w * .27, pill: v.w * .48, band: v.w * .22 })[s] ?? v.w * .2;
const box = (w, h, rx, c = "", y = 0) => `<rect${c && ` class="${c}"`} x="${f(-w / 2)}" y="${f(-h / 2 + y)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.max(0, Math.min(rx, w / 2, h / 2)))}"/>`;

/* 케이스 윤곽: 가로 v.w, 세로 v.h 가 그대로 들어간다 */
export function caseShape(v, shape) {
  if (shape !== "round") return box(v.w, H(v), corner(v, shape));
  let lugs = ""; const w = v.w, y = H(v) / 2;
  if (y * 2 > w + 1) for (const sx of [-1, 1]) for (const sy of [-1, 1])
lugs += `<path d="M${f(sx * w * .42)} ${f(sy * w * .26)}C${f(sx * w * .375)} ${f(sy * w * .4)} ${f(sx * w * .345)} ${f(sy * (y - w * .07))} ${f(sx * w * .335)} ${f(sy * (y - .7))}Q${f(sx * w * .33)} ${f(sy * y)} ${f(sx * w * .315)} ${f(sy * y)}H${f(sx * w * .268)}V${f(sy * w * .3)}Z"/>`;
  return lugs + `<circle r="${f(w / 2)}"/>`;
}
/* 겹쳐 볼 때 쓰는 테두리만 */
export const outline = (v, shape, c = "ring") => shape === "round" ? `<circle class="${c}" r="${f(v.w / 2)}"/>` : box(v.w, H(v), corner(v, shape), c);

function strap(v, shape, len, plain) {
  const w = v.w, y = H(v) / 2, fam = family(shape);
  const a = w * ({ round: .255, cushion: .31, rect: .36, smart: shape === "pill" || shape === "band" ? .4 : .32 })[fam], b = a * (fam === "cushion" ? .82 : .86);
  const y0 = shape === "round" ? w * .42 : y - w * .1; let o = "";
  for (const s of [-1, 1]) {
    o += `<path class="strap" d="M${f(-a)} ${f(s * y0)}L${f(-b)} ${f(s * len)}H${f(b)}L${f(a)} ${f(s * y0)}Z"/>`;
    const at = d => a + (b - a) * Math.min(1, d / (len - y0));
    if (fam === "cushion") for (let d = w * .1 + 1.6; y0 + d < len; d += 4.4) { const e = at(d); o += `<path class="link" d="M${f(-e)} ${f(s * (y0 + d))}H${f(e)}M${f(-e * .5)} ${f(s * (y0 + d))}V${f(s * Math.min(len, y0 + d + 4.4))}M${f(e * .5)} ${f(s * (y0 + d))}V${f(s * Math.min(len, y0 + d + 4.4))}"/>`; }
    else if (fam === "smart") { for (let d = w * .1 + 11; y0 + d < len; d += 5) o += `<rect class="link" x="-1.1" y="${f(s * (y0 + d) - .7)}" width="2.2" height="1.4" rx=".7"/>`; }
    else if (!plain) { const g = y0 + (shape === "round" ? Math.max(1.5, y - y0 + 1.4) : w * .1 + 1.4); o += `<path class="stitch" d="M${f(-a + 1.4)} ${f(s * g)}L${f(-b + 1.4)} ${f(s * len)}M${f(a - 1.4)} ${f(s * g)}L${f(b - 1.4)} ${f(s * len)}"/>`; }
  }
  return o;
}
const crown = (w, y = 0) => `<path class="crown" d="M${f(w / 2 - .2)} ${f(y - 1.3)}h.5v-.5h1.2q.5 0 .5 .5v2.6q0 .5 -.5 .5h-1.2v-.5h-.5z"/>`;
function ticks(r, st = "bar") { // 60칸과 열두 칸. 눈금은 막대, 숫자, 점 세 가지
  let a = "", b = "", o = "";
  for (let i = 0; i < 60; i++) {
    const t = i * Math.PI / 30, s = Math.sin(t), c = -Math.cos(t), p = (q, u) => `${f(s * q)} ${f(c * q)}`;
    if (i % 5) a += `M${p(r * .97)}L${p(r * .925)}`;
    else if (st === "dot" && i % 15) o += `<circle class="pin" cx="${f(s * r * .83)}" cy="${f(c * r * .83)}" r="${f(r * .055)}"/>`;
    else if (st === "num" && !(i % 15)) o += `<text class="num" x="${f(s * r * .75)}" y="${f(c * r * .75 + r * .1)}" font-size="${f(r * .28)}" text-anchor="middle">${i / 5 || 12}</text>`;
    else b += `M${p(r * .95)}L${p(r * (i % 15 ? .8 : .72))}`;
  }
  return `<path class="min" d="${a}"/><path class="bar5" d="${b}"/>${o}`;
}
const hand = (l, w, deg, c) => `<path class="hand ${c}" d="M0 ${f(l * .16)}L${f(-w / 2)} 0L${f(-w * .32)} ${f(-l * .9)}L0 ${f(-l)}L${f(w * .32)} ${f(-l * .9)}L${f(w / 2)} 0Z" transform="rotate(${deg})"/>`;
const hands = (l, c) => hand(l * .62, l * .1, -56, c) + hand(l * .94, l * .075, 48, c) + `<path class="sec ${c}" d="M0 ${f(l * .22)}V${f(-l * .95)}" transform="rotate(205)"/><circle class="pin ${c}" r="${f(Math.max(.45, l * .055))}"/>`;
const digits = (size, y = 0, t = "10:08") => `<text class="lcd" y="${f(y + size * .36)}" font-size="${f(size)}" text-anchor="middle">${t}</text>`;

function face(v, shape, dig, mk) {
  const w = v.w, h = H(v), fam = family(shape), m = Math.min(w, h);
  if (dig) { // 숫자판 시계: 액정 하나
    const a = w * .7, b = h * .42;
    return box(w * .86, h * .8, w * .08, "bezel") + box(a, b, .8, "screen", h * .02) + digits(a * .33, h * .03) + `<path class="link" d="M${f(-w * .3)} ${f(-h * .28)}H${f(w * .3)}M${f(-w * .2)} ${f(h * .33)}H${f(w * .2)}"/>`;
  }
  if (fam === "round") { const r = w * .425; return `<circle class="bezel" r="${f(w * .465)}"/><circle class="dial dk" r="${f(r)}"/>` + ticks(r, mk) + hands(r * .82, "dk"); }
  if (fam === "cushion") { const r = m * .405; return `<circle class="bezel" r="${f(m * .455)}"/><circle class="dial gr" r="${f(r)}"/>` + ticks(r, mk) + hands(r * .82, ""); }
  if (fam === "rect") {
    const a = w * .36, b = h * .375, q = w * .3, z = b - (a - q); let bars = "";
    for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6, s = Math.sin(t), c = -Math.cos(t), k = Math.min(q / Math.max(1e-6, Math.abs(s)), z / Math.max(1e-6, Math.abs(c))), d = i % 3 ? .84 : .74; bars += `M${f(s * k * .97)} ${f(c * k * .97)}L${f(s * k * d)} ${f(c * k * d)}`; }
    return box(w * .82, h * .84, w * .05, "bezel") + box(a * 2, b * 2, .5, "dial") + box(q * 2, z * 2, .2, "track") + `<path class="bar5" d="${bars}"/>` + hands(q * .95, "");
  }
  if (shape === "cushion" || shape === "round") { const r = m * .42; return `<circle class="screen" r="${f(r)}"/>` + digits(r * .62); }
  return box(w * .88, h * .9, corner(v, shape) * .82, "screen") + (h / w > 1.35 ? digits(w * .42, -w * .2, "10") + digits(w * .42, w * .22, "08") : digits(w * .27, -h * .04) + `<path class="arc" d="M${f(-w * .26)} ${f(h * .24)}H${f(w * .26)}"/><path class="arc on" d="M${f(-w * .26)} ${f(h * .24)}H${f(w * .08)}"/>`);
}
/* 둥근 스마트워치도 스마트워치로 그린다 */
export function watch(v, shape, { len = 60, dig = false, smart = false, look } = {}) {
  const roundSmart = smart && (shape === "round" || shape === "cushion"), st = roundSmart ? "square" : shape;
  const inner = roundSmart ? `<circle class="screen" r="${f(Math.min(v.w, H(v)) * .43)}"/>` + digits(v.w * .26, -v.w * .02) + `<path class="arc" d="M${f(-v.w * .2)} ${f(v.w * .19)}H${f(v.w * .2)}"/><path class="arc on" d="M${f(-v.w * .2)} ${f(v.w * .19)}H${f(v.w * .06)}"/>` : face(v, shape, dig, look?.[3]);
  const knob = shape === "pill" || shape === "band" ? "" : crown(v.w, smart ? -H(v) * .16 : 0);
  const art = strap(v, st, len, dig) + (dig ? "" : knob) + `<g class="case">${caseShape(v, shape)}</g>` + inner;
  return look ? `<g style="--dial:${look[0]};--mark:${look[1]};--strap:${family(st) === "cushion" ? "#dde1e4" : look[2]}">${art}</g>` : art;
}
/* 옆모습: 왼쪽이 손목, 오른쪽이 유리. 가로 전체가 공식 두께 v.t 이다 */
export function side(v, shape) {
  const t = v.t, y = H(v) / 2, L = -t / 2, R = t / 2, c = Math.min(y * .5, t * .55), lug = shape === "round" && H(v) > v.w + 1, e = lug ? v.w / 2 : y;
  const lugs = lug ? [-1, 1].map(s => `<path d="M${f(R - t * .34)} ${f(s * e * .8)}C${f(R - t * .36)} ${f(s * (e + (y - e) * .7))} ${f(L + t * .46)} ${f(s * y)} ${f(L + t * .2)} ${f(s * y)}Q${f(L + t * .08)} ${f(s * y)} ${f(L + t * .1)} ${f(s * (y - 1))}L${f(L + t * .2)} ${f(s * e * .7)}Z"/>`).join("") : "";
  return `<g class="case">${lugs}<path d="M${f(L)} ${f(-e * .72)}L${f(L + t * .16)} ${f(-e + c * .4)}Q${f(L + t * .2)} ${f(-e)} ${f(L + t * .34)} ${f(-e)}H${f(R - t * .3)}Q${f(R - t * .1)} ${f(-e)} ${f(R - t * .1)} ${f(-e + c * .6)}Q${f(R)} ${f(-e * .5)} ${f(R)} 0Q${f(R)} ${f(e * .5)} ${f(R - t * .1)} ${f(e - c * .6)}Q${f(R - t * .1)} ${f(e)} ${f(R - t * .3)} ${f(e)}H${f(L + t * .34)}Q${f(L + t * .2)} ${f(e)} ${f(L + t * .16)} ${f(e - c * .4)}L${f(L)} ${f(e * .72)}Z"/></g>`
    + `<path class="link" d="M${f(L + t * .16)} ${f(-e + c * .5)}V${f(e - c * .5)}M${f(R - t * .1)} ${f(-e + c * .6)}V${f(e - c * .6)}"/>` + (["pill", "band"].includes(shape) ? "" : `<rect class="crown" x="${f(-Math.min(1.6, t * .16))}" y="-1.8" width="${f(Math.min(3.2, t * .32))}" height="3.6" rx=".8"/>`);
}
