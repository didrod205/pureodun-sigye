import { watch, outline, side, lookOf, corner } from "./draw.js?v=7";
import { scaleOf, fromCard, toPx, r1, CARD_H } from "./scale.js?v=7";
import { loadList } from "./load.js?v=7";
import { lockStage, secondFinger } from "./touch.js?v=7";
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const qp = new URLSearchParams(location.search), still = matchMedia("(prefers-reduced-motion:reduce)");
const measure = () => scaleOf(store.get("pxmm"), navigator.userAgent, screen.width, screen.height, devicePixelRatio, innerWidth);
const wide = matchMedia("(min-width:900px) and (pointer:fine)"); // 컴퓨터: 시계를 올릴 수 없으니 잰 숫자를 넣는다
const saved = store.get("own"), sc = measure(), EX = 36;
const st = { k: sc.k, sure: sc.sure, by: sc.by, step: 2, kind: store.get("kind") || "round", own: saved || EX, ownH: store.get("ownH") || 44, wrist: store.get("wrist") || 54,
  real: !!saved, touched: !!saved, i: 0, s: 0, picks: (store.get("picks") || []).slice(0, 3), sel: 0, done: null, f: "", all: false, day: store.get("day") || "" };
if (+qp.get("now")) { st.own = +qp.get("now"); st.real = st.touched = true; st.kind = +qp.get("nh") ? "square" : "round"; if (+qp.get("nh")) st.ownH = +qp.get("nh"); }
const KEYS = { round: "own", square: "own", wrist: "wrist" };
let D = JSON.parse($("#seed").textContent), list = D.models;

/* 이름과 숫자 */
const m = () => list[st.i], v = () => m().v[st.s];
const label = y => /^[\d.]+$/.test(y.s) ? y.s + " mm" : y.s;
const full = x => x.m.name + (x.m.v.length > 1 ? " " + label(x.v) : "");
const id = () => m().key + "." + v().s;
const find = k => { const p = k.indexOf("."), a = D.models.find(x => x.key === k.slice(0, p)), b = a && a.v.find(y => y.s === k.slice(p + 1)); return b && { m: a, v: b }; };
const flat = () => D.models.flatMap(x => x.v.map(y => ({ m: x, v: y })));
const won = n => n.toLocaleString("ko-KR") + "원";
const opt = x => ({ dig: x.dig, smart: x.smart, look: lookOf(x.key, x.smart) });
/* 예시와 숫자로 넣은 값은 공식 치수와의 뺄셈이라 화면이 안 맞아도 사실이다. 어림 화면에 대고 잰 값일 때만 차이를 말하지 않는다 */
const can = () => st.sure || !st.real || wide.matches;
const K = () => st.sure || st.step === 0 ? st.k : wide.matches ? 7.6 : st.k;
const nowWord = () => st.real ? "지금 시계" : `예시 ${st.own} mm`;
const diff = y => { const d = r1(y.w - st.own); return !can() ? "" : d === 0 ? "같음" : `${Math.abs(d)} mm ${d > 0 ? "큼" : "작음"}`; };
const compare = y => { const d = r1(y.w - st.own); return !can() ? `가로 ${y.w} mm 시계예요` : d === 0 ? "지금 시계와 가로가 같아요" : `지금 시계보다 ${Math.abs(d)} mm ${d > 0 ? "커요" : "작아요"}`; };
const dims = y => `가로 ${y.w}${y.h ? `, 세로 ${y.h}` : ""}${y.t ? `, 두께 ${y.t}` : ""} mm`;

/* 그리기: viewBox 를 화면 mm 로 잡으므로 그림의 1 은 늘 1 mm */
let cur = null, raf = 0;
const own = (c, up) => st.kind === "square" ? (up ? outline({ w: st.own, h: st.ownH }, "rect", c) : `<g transform="rotate(-90)">${outline({ w: st.own, h: st.ownH }, "rect", c)}</g>`) : `<circle class="${c}" r="${st.own / 2}"/>`;
function grid(W, H) {
  let a = "", b = "";
  for (let x = Math.ceil(-W / 10) * 5; x < W / 2; x += 5) x % 10 ? a += `M${x} ${-H / 2}V${H / 2}` : b += `M${x} ${-H / 2}V${H / 2}`;
  for (let y = Math.ceil(-H / 10) * 5; y < H / 2; y += 5) y % 10 ? a += `M${-W / 2} ${y}H${W / 2}` : b += `M${-W / 2} ${y}H${W / 2}`;
  return `<path class="g5" d="${a}"/><path class="g10" d="${b}"/>`;
}
function wristAt(W) { // 두 선이 다 들어가면 가운데, 아니면 왼쪽 끝을 화면 가장자리에
  const fit = st.wrist <= W - 5, l = fit ? -st.wrist / 2 : -W / 2 + .4; return { fit, l, r: l + st.wrist, c: l + st.wrist / 2, out: r1(l + st.wrist - W / 2) };
}
const arm = (W, H) => { const a = wristAt(W); return `<rect class="arm" x="${a.l}" y="${-H / 2}" width="${a.r - a.l}" height="${H}"/>`; };
function wristLines(W, H) {
  const a = wristAt(W); let o = `<path class="own" d="M${a.l} ${-H / 2}V${H / 2}M${a.r} ${-H / 2}V${H / 2}"/>`;
  if (a.r > W / 2) o += `<path class="own" d="M${W / 2 - 9} ${-H / 2 + 7}h7m-2.4 -2l2.4 2l-2.4 2"/><text class="tr" x="${W / 2 - 1.6}" y="${-H / 2 + 4}" text-anchor="end">오른쪽 선은 화면 밖 ${a.out} mm</text>`;
  return o;
}
const bars = (W, H, w) => { // 아래쪽 길이 막대 두 줄
  const y = H / 2 - 6.6, tag = st.own < 30 ? (st.real ? "지금" : "예시") : st.real ? "지금 시계" : "그 사람 시계 예시", line = (l, yy, c, t) => `<path class="dim ${c}" d="M${-l / 2} ${yy - .9}v1.8M${l / 2} ${yy - .9}v1.8M${-l / 2} ${yy}H${l / 2}"/><text class="dimt ${c}" x="0" y="${yy + .85}" text-anchor="middle">${t}</text>`;
  return `<rect class="wipe" x="${-W / 2}" y="${y - 1.8}" width="${W}" height="12"/>` + line(w, y, "", `${r1(w)}`) + line(st.own, y + 3.9, "rd", can() ? `${tag} ${st.own}` : "지금 시계");
};
function scene() {
  const box = $("#stage"), W = box.clientWidth / K(), H = box.clientHeight / K(), svg = $("#scene"); if (!W || !H) return;
  svg.setAttribute("viewBox", `${-W / 2} ${-H / 2} ${W} ${H}`);
  let o = grid(W, H);
  if (st.step === 0) {
    const y = Math.max(-H / 2 + 8, -42.8), a = CARD_H / 2;
    o += `<g class="card"><rect x="${-a}" y="${y}" width="${CARD_H}" height="85.6" rx="3.2"/><rect class="chip" x="-5.4" y="${y + 11}" width="10.8" height="8.6" rx="1.4"/><path class="chipl" d="M-5.4 ${y + 15.3}h3.4M2 ${y + 15.3}h3.4M-2 ${y + 11}v8.6M2 ${y + 11}v8.6"/></g><path class="edge" d="M${-a} ${-H / 2}V${H / 2}M${a} ${-H / 2}V${H / 2}"/><path class="arrow" d="M${-a + 1.5} ${y - 3.6}H${a - 1.5}m-2 -1.5l2 1.5l-2 1.5M${-a + 3.5} ${y - 5.1}l-2 1.5l2 1.5"/><text class="tk" x="0" y="${y - 2.6}" text-anchor="middle">카드 짧은 쪽</text><text class="tk" x="0" y="${y + 30}" text-anchor="middle">카드를 세워서 여기에 대세요</text>`;
  } else if (st.step === 1 && st.kind === "wrist") o += arm(W, H) + wristLines(W, H);
  else if (st.step === 1) {
    const x = (st.kind === "square" ? st.ownH : st.own) / 2, y = st.own / 2;
    o += `<g id="demo" class="ghost${st.touched ? " off" : ""}"><g transform="rotate(-90)">${st.kind === "square" ? watch({ w: 30, h: 38, t: 8 }, "rect", { len: 70 }) : watch({ w: 38, h: 45, t: 11 }, "round", { len: 70 })}</g></g>`
      + `<path class="cross" d="M${-W / 2} 0H${-x - 1.5}M${x + 1.5} 0H${W / 2}M0 ${-H / 2}V${-y - 1.5}M0 ${y + 1.5}V${H / 2}"/>${own("own dash")}`;
  } else if (st.step === 2) {
    const c = cur || v(), x = m();
    if (st.kind === "wrist") { const a = wristAt(W); o += arm(W, H) + `<g transform="translate(${a.c} 0) rotate(-90)">${watch(c, x.shape, { len: 90, ...opt(x) })}</g>` + wristLines(W, H); }
    else {
      const big = Math.max(c.w, st.own), t = c.t || 0, room = t && big + t + 9 <= W, dx = room ? -(t + 3.4) / 2 : 0, dy = -4.2;
      o += `<g transform="translate(${dx} ${dy})">${watch(c, x.shape, { len: 90, ...opt(x) })}${own("own", true)}</g>`;
      if (room) o += `<g transform="translate(${dx + big / 2 + 3.4 + t / 2} ${dy})"><rect class="wipe" x="${-t / 2 - .6}" y="${-(c.h || c.w) / 2 - 1}" width="${t + 1.2}" height="${(c.h || c.w) + 2}"/>${side(c, x.shape)}</g>`;
      o += `<g transform="translate(${dx} 0)">${bars(W * 2, H, c.w)}</g>`;
      if (room) o += `<text class="dimt" x="${dx + big / 2 + 3.4 + t / 2}" y="${H / 2 - 5.75}" text-anchor="middle">두께 ${r1(t)}</text>`;
    }
  } else if (st.step === 3 && !st.done) {
    const a = st.picks.map(find).filter(Boolean), s = a[st.sel]; let tags = "";
    if (s) o += `<g transform="translate(-4 0)"><g>${watch(s.v, s.m.shape, { len: 90, ...opt(s.m) })}</g>${a.map((x, i) => {
      const r = x.v.w / 2, h = (x.v.h || x.v.w) / 2, yy = [-9, 0, 9][i + (a.length === 1 ? 1 : 0)], cr = Math.min(corner(x.v, x.m.shape), h), over = Math.abs(yy) - (h - cr), xx = x.m.shape === "round" ? Math.sqrt(r * r - yy * yy) : over > 0 ? r - cr + Math.sqrt(cr * cr - over * over) : r, X = W / 2 - 1.5;
      tags += `<path class="lead${i === st.sel ? " on" : ""}" d="M${xx} ${yy}H${X}"/><circle class="tag${i === st.sel ? " on" : ""}" cx="${X}" cy="${yy}" r="2.5"/><text class="tagt${i === st.sel ? " on" : ""}" x="${X}" y="${yy + 1}" text-anchor="middle">${i + 1}</text>`;
      return outline(x.v, x.m.shape, i === st.sel ? "pick on" : `pick n${i}`); }).join("")}${st.kind === "wrist" ? "" : own("own", true)}${tags}</g>`;
    else o += st.kind === "wrist" ? "" : own("own dash", true);
  }
  svg.innerHTML = o;
}
function morph() { // 시계를 넘기면 윤곽이 부드럽게 커지고 작아진다
  cancelAnimationFrame(raf); const to = v(), a = cur; if (!a || still.matches || st.step !== 2) { cur = { ...to }; scene(); return; }
  const from = { w: a.w, h: a.h || a.w, t: a.t || 0 }, end = { w: to.w, h: to.h || to.w, t: to.t || 0 }, t0 = performance.now();
  const tick = now => { const p = Math.min(1, (now - t0) / 420), e = 1 - (1 - p) ** 3, mid = k => from[k] + (end[k] - from[k]) * e; cur = p < 1 ? { w: mid("w"), h: mid("h"), t: mid("t") } : { ...to }; scene(); if (p < 1) raf = requestAnimationFrame(tick); };
  raf = requestAnimationFrame(tick);
}

/* 질문 고르기: 옆으로 미는 줄 대신 아래로 펼친다 */
const fold = on => { $("#tools").classList.toggle("open", on); $("#qBtn").setAttribute("aria-expanded", on); };

const same = () => { const a = st.picks.map(find).filter(Boolean).map(x => x.v.w), i = a.findIndex((w, k) => a.indexOf(w) !== k); return i < 0 ? "" : `${a.indexOf(a[i]) + 1}번과 ${i + 1}번은 가로가 같아요. `; };

/* 글 */
const qOf = k => D.q.find(q => q.k === k);
function words() {
  const W = st.kind === "wrist", x = m(), y = v(); let h = "", n = "";
  if (st.step === 0) { h = "신용카드를 세워 대고<br>오른쪽 선을 맞추세요"; n = "한 번만 맞추면 시계가 실물 크기로 보여요."; }
  else if (st.step === 1) { h = wide.matches ? "그 사람 시계의<br>가로 길이를 넣으세요" : W ? "휴대폰 옆에 손목을<br>나란히 대 보세요" : `풀어 둔 시계를<br>빨간 ${st.kind === "square" ? "네모" : "원"}에 올려 보세요`;
    const a = wristAt($("#stage").clientWidth / K());
    n = wide.matches ? "화면에 시계를 올려 재기는 휴대폰에서 됩니다." : W ? (a.fit ? "빨간 두 선을 손목 양쪽 끝에 맞추세요." : a.out > 0 ? "화면보다 넓은 손목은 줄자로 잰 값을 맞추세요." : "손목 왼쪽 끝을 화면 왼쪽 가장자리에 대세요.") : "줄은 양옆으로 눕혀요. 긁힘이 걱정되면 얇은 비닐을 까세요."; }
  else if (st.step === 2 && !st.real && !W) { h = "선물할 시계, <br>그 사람 시계 위에 대 보세요"; const d = r1(y.w - st.own); n = `${full({ m: x, v: y })}, 예시보다 <b>${d ? `${Math.abs(d)} mm ${d > 0 ? "커요" : "작아요"}` : "크지도 작지도 않아요"}</b>`; }
  else if (st.step === 2) {
    let big = compare(y), day0 = left(), sub = !can() ? "카드로 맞추면 지금 시계와 얼마나 다른지 나와요." : `지금 ${st.own} mm, 이 시계 ${y.w} mm${day0 === null ? "" : day0 ? `. 선물할 날까지 ${day0}일` : ". 오늘이 선물할 날"}`;
    if (W) { const rest = y.hk === "lug" ? r1(st.wrist - y.h) : null;
      big = rest === null || !can() ? (y.h ? `세로 ${y.h} mm 시계예요` : "세로 길이가 없는 시계예요") : rest >= 0 ? `손목에 ${rest} mm 남아요` : `손목 밖으로 ${-rest} mm 나와요`;
      sub = rest === null ? "제조사가 러그 끝에서 끝까지를 적지 않아 남는 폭은 비웠어요." : `러그 끝에서 끝까지 ${y.h} mm, 손목 ${st.wrist} mm`; }
    h = `<small>${full({ m: x, v: y })}</small>${big}`; n = sub; }
  else if (st.done) { h = `<small>이 시계로 정했어요</small>${full(find(st.done))}`; n = "가게나 판매자에게 이 쪽지를 보여 주세요."; }
  else { const c = st.picks.length; h = c > 1 ? `후보 ${c === 3 ? "셋" : "둘"}을<br>겹쳐 봤어요` : c ? "후보 하나를<br>담아 두었어요" : "아직 담은 후보가<br>없어요"; n = c ? same() + "번호를 누르면 앞으로 나와요." : "보기에서 셋까지 담아 겹쳐 볼 수 있어요."; }
  h = h.replace(/(\S)<br>/g, "$1 <br>"); if ($("#ask").innerHTML !== h) $("#ask").innerHTML = h; $("#note").innerHTML = n;
  const A = $("#app").dataset; A.step = st.step; A.kind = st.kind; A.done = st.done ? 1 : ""; A.real = st.real ? 1 : "";
  $$("#steps button").forEach(b => b.dataset.go == (st.step || 1) ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
  $$("#how li").forEach(b => b.classList.toggle("on", +b.dataset.n === st.step));
  $("#nPick").textContent = st.picks.length || "";
  for (let i = 0; i < 4; i++) $("#p" + i).hidden = i !== st.step;
  const T = $("#tools"); if (st.step !== 2) fold(false); $("#chips").hidden = $("#qBtn").hidden = st.step !== 2; $("#badge").hidden = st.sure || st.step < 2 || !!st.done; T.hidden = $("#badge").hidden && $("#qBtn").hidden;
  $("#qBtn").textContent = qOf(st.f)?.t || (st.f === "fresh" ? "이번 주에 늘어난 시계" : "추천 시계 전체");
  /* 재기 */
  $$("[data-kind-to]").forEach(b => b.setAttribute("aria-pressed", b.dataset.kindTo === st.kind));
  const val = st[KEYS[st.kind]], r = $("#own"); r.min = W ? 38 : 18; r.max = W ? 80 : 52; r.value = val; r.setAttribute("aria-label", W ? "손목 너비" : st.kind === "square" ? "짧은 쪽 길이" : "시계 지름");
  $("#ownOut").textContent = val + (st.kind === "square" ? ` x ${st.ownH}` : "") + " mm";
  $("#rowH").hidden = st.kind !== "square"; $("#ownH").value = st.ownH;
  $("#go2").textContent = W ? "이 손목에 놓아 보기" : wide.matches ? "이 크기로 겹쳐 보기" : "시계를 치우고 보기"; $("#sample").textContent = st.real ? "그대로 두고 돌아가기" : "예시로 돌아가기";
  /* 보기 */
  $("#wName").textContent = x.name; $("#wWon").innerHTML = y.won ? won(y.won) + "<small>공식 가격</small>" : "공식 가격 확인 안 됨"; $("#wWon").className = y.won ? "" : "no"; $("#wDim").lastChild.textContent = dims(y) + (y.g ? `, ${y.g} g` : "");
  $("#sizes").innerHTML = x.v.length > 1 ? x.v.map((z, i) => `<button type="button" data-i="${i}" aria-pressed="${i === st.s}">${label(z)}</button>`).join("") : ""; $("#sizes").hidden = x.v.length < 2;
  const g = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, q = qOf(st.f);
  $("#wCnt").lastChild.innerHTML = `${D.all}편 중 ${x.all}편에 나왔${x.told == null ? "어요" : `고, 크기까지 적은 답은 ${x.told}편뿐이에요`}. ${g(x.url, "GenRank")}`;
  $("#wQ").lastChild.innerHTML = q ? `“${q.q}” ${q.n}편 중 ${x.qc[q.k] || 0}편. ${g("https://www.genrank.com/ko-kr/q/" + q.k, `GenRank ${D.weekKo.slice(6)} 주`)}` : st.f === "fresh" ? `${D.weekKo.slice(6)} 주 답에 지난주보다 더 나온 시계, ${st.own} mm와 1 mm 안 ${g("https://www.genrank.com/ko-kr/c/products-fashion-watches", "GenRank 시계")}` : `질문 ${D.q.length}개에 나온 시계 전부 ${g("https://www.genrank.com/ko-kr/c/products-fashion-watches", "GenRank 시계")}`;
  const c = st.picks.length, had = st.picks.includes(id()), full3 = c === 3, M1 = $("#measure"), K1 = $("#keep"), O1 = $("#over"), ex = !st.real && !W;
  M1.hidden = !ex || full3 && !ex; K1.hidden = full3 && !ex && !had; O1.hidden = full3 ? false : ex || !c || c === 1 && !had;
  if (full3) { M1.hidden = true; K1.hidden = !had; }
  K1.textContent = had ? "담음, 빼기" : `담기 ${c}/3`; O1.textContent = full3 ? "셋을 겹쳐 보기" : c === 2 ? "둘을 겹쳐 보기" : "다른 시계도 보기";
  K1.className = !ex && !had && !full3 ? "main" : "line"; O1.className = full3 || had && !ex ? "main" : "line";
  const shown = [M1, K1, O1].filter(b => !b.hidden); $("#acts").className = shown.length > 1 ? "two" : ""; $("#acts").style.direction = "";
  $("#maker").href = y.wonUrl || y.url;
  $$("#chips button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === st.f));
  $("#side").innerHTML = list.slice(0, 9).map(z => { const b = [...z.v].sort((p, q) => Math.abs(p.w - st.own) - Math.abs(q.w - st.own))[0]; return `<li><button type="button" data-id="${z.key}.${b.s}" aria-pressed="${z === x}"><span>${z.name}<i>${b.w} mm${can() ? ", " + diff(b) : ""}</i></span><em>${b.won ? won(b.won) : "가격 확인 안 됨"}</em></button></li>`; }).join("");
}
function rail() {
  const q = qOf(st.f); let a = flat().filter(x => !q || x.m.qc[q.k]); const total = a.length;
  a.sort((p, q) => Math.abs(p.v.w - st.own) - Math.abs(q.v.w - st.own)); if (!st.all) a = a.slice(0, 8); a.sort((p, q) => p.v.w - q.v.w);
  $("#nearH").textContent = `${st.own} mm와 가까운 ${q ? q.t + " " : ""}추천 시계`;
  $("#railBox").innerHTML = `<ol class="rail" style="--now:${toPx(st.own, K())}px">${a.map(x => `<li><button type="button" data-id="${x.m.key}.${x.v.s}"><span class="nm">${x.m.name} <i>${/^[\d.]+$/.test(x.v.s) ? "" : x.v.s + " "}${x.v.w} mm</i></span><span class="mmv"><b>${diff(x.v)}</b></span><span class="bar" style="width:${toPx(x.v.w, K())}px"></span></button></li>`).join("")}</ol>`;
  const b = $("#moreRows"); b.hidden = total <= 8; b.textContent = st.all ? "가까운 8개만 보기" : `${total}가지 모두 보기`;
}
/* 이번 주 답에 더 늘어난 시계 가운데 이 크기와 1 mm 안. 다시 올 이유 */
const fresh = () => D.models.filter(x => x.cur > x.prev).flatMap(x => { const y = [...x.v].sort((p, q) => Math.abs(p.w - st.own) - Math.abs(q.w - st.own))[0]; return Math.abs(y.w - st.own) <= 1 ? [{ m: x, v: y }] : []; }).sort((a, b) => (b.m.cur - b.m.prev) - (a.m.cur - a.m.prev));
const left = () => { if (!st.day) return null; const n = Math.round((new Date(st.day + "T00:00") - new Date().setHours(0, 0, 0, 0)) / 864e5); return n >= 0 ? n : null; };
function strip() {
  const a = D.seed ? null : fresh().length, d = left();
  $("#cOwnV").textContent = st.kind === "wrist" && !st.real ? `손목 ${st.wrist} mm` : `${st.real ? "" : "예시 "}${st.own} mm`;
  if (a !== null) $("#cNewV").textContent = a ? `비슷한 크기 ${a}종이 답에 늘었어요` : "이번 주는 늘어난 시계가 없어요";
  $("#cDayV").textContent = d === null ? "날짜 넣기" : d ? `${d}일 남음` : "오늘"; $("#gday").value = st.day;
}
const how = () => wide.matches ? "직접 넣은 값" : "휴대폰 화면에 대고 잰 값";
function picks() {
  const a = st.picks.map(find).filter(Boolean); if (st.sel >= a.length) st.sel = 0;
  $("#pickList").innerHTML = a.map((x, i) => `<li><button type="button" data-sel="${i}" aria-pressed="${i === st.sel}"><em>${i + 1}</em><span>${full(x)}<i>${x.v.w} mm${can() && st.kind !== "wrist" ? `, ${diff(x.v)}` : ""}${x.v.won ? `, ${won(x.v.won)}` : ""}</i></span></button><button type="button" class="x" data-drop="${i}" aria-label="${full(x)} 빼기">빼기</button></li>`).join("");
  $("#none").hidden = !!a.length; $("#pickOn").hidden = !a.length || !!st.done; $("#doneOn").hidden = !st.done; $("#pickList").hidden = !!st.done;
  if (a[st.sel]) $("#decide").textContent = `${a[st.sel].m.name}로 정하기`.replace(/([가-힣])로 /, (_, c) => { const j = (c.charCodeAt(0) - 0xac00) % 28; return c + (j && j !== 8 ? "으로 " : "로 "); });
  $("#slip").hidden = !(st.step === 3 && st.done); $("#scene").style.visibility = st.step === 3 && st.done ? "hidden" : "";
  if (st.done) { const x = find(st.done), y = x.v, hh = Math.max(x.m.shape === "round" ? y.w : y.h || y.w, st.kind === "square" ? st.ownH : st.own) + 5, R = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
    $("#slip").innerHTML = `<div class="paper"><p class="pt">시계 선물 쪽지</p><svg class="mini" viewBox="-26 ${-hh / 2} 52 ${hh}" style="width:${52 * K()}px" aria-hidden="true">${watch(y, x.m.shape, { len: 40, ...opt(x.m) })}${st.kind === "wrist" ? "" : own("own", true)}</svg><dl>${R("모델", full(x))}${R("품번", y.rep)}${R("크기", dims(y))}${y.won ? R("공식 가격", won(y.won) + `<i>제조사 사이트, ${D.checkedKo}</i>`) : ""}${st.kind === "wrist" ? "" : R("지금 시계", `<b class="r">${can() ? "" : "어림 "}${st.own}${st.kind === "square" ? ` x ${st.ownH}` : ""} mm</b><i>${st.real ? how() : "예시 값, 아직 재지 않음"}</i>`)}</dl></div>`; }
}
function draw(move) { words(); if (!move) { cancelAnimationFrame(raf); cur = { ...v() }; } picks(); strip(); rail(); move ? morph() : scene(); }

/* 옮겨 다니기 */
function go(n) { if (n === 1 && !st.sure && !wide.matches) { st.next = 1; return openCal(); } hush(); if (n < 2) st.done = null; if (n === 2 && st.step === 1) { nearest(); if (st.kind === "wrist" && v().hk !== "lug") { const a = list.find(x => x.v.some(y => y.hk === "lug")); if (a) { st.i = list.indexOf(a); nearest(); if (v().hk !== "lug") st.s = a.v.findIndex(y => y.hk === "lug"); } } } st.step = n; draw(); scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" }); awake(); }
function show(k) { const x = find(k); if (!x) return; if (!list.includes(x.m)) { st.f = ""; list = D.models; } hush(); const was = st.step === 2; st.i = list.indexOf(x.m); st.s = x.m.v.indexOf(x.v); st.done = null; st.step = 2; draw(was); scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" }); }
function nearest() { const a = m().v.map(y => Math.abs(y.w - st.own)); st.s = a.indexOf(Math.min(...a)); }
function filter(f) { // 질문으로 거르고, 그 질문 답에 많이 나온 차례로
  st.f = f; list = f === "fresh" ? fresh().map(x => x.m) : f ? D.models.filter(x => x.qc[f]).sort((a, b) => b.qc[f] - a.qc[f]) : D.models; if (!list.length) list = D.models; st.i = 0; nearest(); st.all = false;
}
function step(n) { hush(); st.i = (st.i + n + list.length) % list.length; nearest(); draw(true); }
function touch() { if (!st.touched) { st.touched = true; $("#demo")?.classList.add("off"); } }
function setVal(n) {
  const lo = st.kind === "wrist" ? 38 : 18, hi = st.kind === "wrist" ? 80 : 52, k = KEYS[st.kind]; st[k] = Math.min(hi, Math.max(lo, Math.round(n * 2) / 2)); if (st.kind !== "wrist") st.real = true; st.touched = true; store.set(k, st[k]); store.set("kind", st.kind); light();
}
function light() { words(); scene(); strip(); rail(); }
const hush = () => { clearTimeout(tm); $("#toast").hidden = true; };
let tm; function toast(t) { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(tm); tm = setTimeout(() => e.hidden = true, 3200); }

/* 맞추기 */
let moved = false;
$("#calR").oninput = e => { moved = true; $("#calAsk").hidden = true; $("#calOk").hidden = false; st.k = fromCard(+e.target.value); scene(); };
function openCal() { if (st.step) st.back = st.step; moved = false; $("#calAsk").hidden = true; $("#calOk").hidden = false; if (!st.sure) st.k = measure().k; $("#calR").value = st.k * CARD_H; st.step = 0; hush(); draw(); scrollTo({ top: 0 }); }
const calDone = () => { st.k = fromCard(+$("#calR").value); st.sure = true; st.by = "card"; store.set("pxmm", st.k); mm(); const n = st.next || (st.back > 1 ? st.back : 1); st.next = 0; go(n); toast("이제 화면이 실물 크기예요."); };
$("#calOk").onclick = () => { if (moved) return calDone(); $("#calAsk").hidden = false; $("#calOk").hidden = true; }; // 한 번도 안 움직였으면 묻는다
$("#calYes").onclick = calDone; $("#calMore").onclick = () => { $("#calAsk").hidden = true; $("#calOk").hidden = false; $("#calR").focus(); };
$("#calNo").onclick = () => { const s = measure(); Object.assign(st, { k: s.k, sure: s.sure, by: s.by, next: 0 }); go(2); };
$$(".calGo").forEach(b => b.onclick = () => { st.next = 0; openCal(); });
$$("#steps button").forEach(b => b.onclick = () => go(+b.dataset.go));

/* 재기 */
$("#own").oninput = e => setVal(+e.target.value);
$("#ownH").oninput = e => { st.ownH = +e.target.value; st.real = st.touched = true; store.set("ownH", st.ownH); store.set("own", st.own); store.set("kind", "square"); light(); };
$("#less").onclick = () => setVal(st[KEYS[st.kind]] - .5); $("#more").onclick = () => setVal(st[KEYS[st.kind]] + .5);
$$("[data-kind-to]").forEach(b => b.onclick = () => { st.kind = b.dataset.kindTo; if (st.kind === "square" && !st.real) { st.own = 30; st.ownH = 38; } if (st.kind === "round" && !st.real) st.own = EX; draw(); });
$("#go2").onclick = () => { if (st.kind !== "wrist") { st.real = st.touched = true; store.set("own", st.own); store.set("ownH", st.ownH); } store.set("kind", st.kind); go(2); };
$("#sample").onclick = () => { if (!st.real) { st.kind = "round"; st.own = EX; } go(2); };
$("#measure").onclick = () => go(1); $("#cOwn").onclick = () => go(1); $("#over").onclick = () => st.picks.length > 1 ? go(3) : step(1);
$("#cNew").onclick = () => { if (st.kind === "wrist") st.kind = "round"; if (fresh().length) { filter("fresh"); st.done = null; go(2); } };
$("#cDay").onclick = () => { try { $("#gday").showPicker(); } catch {} }; $("#gday").onchange = e => { st.day = e.target.value; store.set("day", st.day); strip(); };
$("#chips").onclick = e => { const b = e.target.closest("[data-f]"); if (b) { filter(b.dataset.f); hush(); fold(false); draw(true); } };
$("#qBtn").onclick = () => fold(!$("#tools").classList.contains("open"));
addEventListener("pointerdown", e => { if (!e.target.closest("#tools")) fold(false); }); addEventListener("keydown", e => { if (e.key === "Escape") fold(false); });
$("#side").onclick = e => { const b = e.target.closest("[data-id]"); if (b) show(b.dataset.id); };

/* 보기 */
$("#prevW").onclick = () => step(-1); $("#nextW").onclick = () => step(1);
$("#sizes").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { st.s = +b.dataset.i; draw(true); } };
$("#keep").onclick = () => {
  const k = id(), had = st.picks.includes(k);
  if (!had && st.picks.length >= 3) return toast("셋까지 담을 수 있어요. 정하기에서 하나를 빼 주세요.");
  st.picks = had ? st.picks.filter(x => x !== k) : [...st.picks, k]; store.set("picks", st.picks); words(); picks();
  toast(had ? "후보에서 뺐어요." : st.picks.length < 3 ? `${st.picks.length}개 담았어요. 셋까지 담을 수 있어요.` : "셋을 다 담았어요.");
};
let sx = null; const stage = $("#stage");
stage.addEventListener("pointerdown", e => { sx = st.step === 2 && e.isPrimary ? e.clientX : null; });
addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 44) step(e.clientX < sx ? 1 : -1); sx = null; });
addEventListener("pointercancel", () => sx = null);

/* 정하기 */
$("#pickList").onclick = e => { const a = e.target.closest("[data-sel]"), b = e.target.closest("[data-drop]"); if (a) st.sel = +a.dataset.sel; if (b) { st.picks.splice(+b.dataset.drop, 1); store.set("picks", st.picks); } if (a || b) draw(); };
$("#auto3").onclick = () => { // 지금 크기와 가장 가까운 서로 다른 시계 셋
  const a = flat().filter(x => !x.m.smart).sort((p, q) => Math.abs(p.v.w - st.own) - Math.abs(q.v.w - st.own) || q.m.cur - p.m.cur), s = new Set();
  st.picks = a.filter(x => !s.has(x.m) && s.add(x.m)).slice(0, 3).map(x => x.m.key + "." + x.v.s); store.set("picks", st.picks); st.sel = 0; draw();
};
$("#back2").onclick = () => go(2);
$("#decide").onclick = () => { st.done = st.picks[st.sel]; draw(); scrollTo({ top: 0 }); };
$("#undo").onclick = () => { st.done = null; draw(); };
const link = k => { const u = new URL(location.pathname, location.origin), x = find(k); u.searchParams.set("m", x.m.key); u.searchParams.set("s", x.v.s); if (st.real && st.kind !== "wrist") { u.searchParams.set("now", st.own); if (st.kind === "square") u.searchParams.set("nh", st.ownH); } if (st.picks.length > 1) u.searchParams.set("pick", st.picks.join("~")); return u.href; };
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { prompt("길게 눌러 복사하세요", t); } }
const memo = () => { const x = find(st.done), y = x.v; return `[시계 선물 쪽지]\n모델: ${full(x)}\n품번: ${y.rep}\n크기: ${dims(y)}\n${y.won ? `공식 가격: ${won(y.won)} (제조사 사이트, ${D.checkedKo} 확인)\n` : ""}${st.kind !== "wrist" && st.real ? `지금 차는 시계: 가로 ${can() ? "" : "어림 "}${st.own} mm (${how()})\n` : ""}제조사 페이지: ${y.wonUrl || y.url}`; };
$("#memo").onclick = () => copy(memo(), "쪽지를 복사했어요. 가게나 판매자에게 붙여 넣으세요.");
$("#send").onclick = async () => {
  const url = link(st.done), text = `${full(find(st.done))} 어때요? 카드로 화면을 맞추면 실물 크기로 보여요.`;
  if (navigator.share) { try { await navigator.share({ title: "풀어 둔 시계", text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  copy(url, "링크를 복사했어요. 받은 사람도 카드로 맞추면 실물 크기로 봅니다.");
};
$("#ics").onclick = () => {
  const d = st.day; if (!d) { $("#cDay").click(); return toast("선물할 날을 먼저 넣어 주세요."); }
  const days = Math.floor((new Date(d + "T00:00") - Date.now()) / 864e5); if (days < 0) return toast("지난 날짜예요. 앞으로 올 날을 골라 주세요.");
  const before = days > 14 ? 14 : 1, s = d.replace(/-/g, ""), x = find(st.done), esc = t => t.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//pureodun-sigye//KO", "BEGIN:VEVENT", `UID:${s}-${Date.now()}@pureodun-sigye`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${s}`, `SUMMARY:${esc("시계 선물하는 날, " + full(x))}`, `DESCRIPTION:${esc(memo())}`, "BEGIN:VALARM", `TRIGGER:-P${before}D`, "ACTION:DISPLAY", "DESCRIPTION:시계 주문할 때입니다", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "gift-watch.ics"; a.click(); toast(before === 14 ? "일정 파일을 만들었어요. 2주 전에 알려 줍니다." : "2주가 안 남아 하루 전 알림으로 만들었어요.");
};

/* 아래 목록 */
$("#railBox").onclick = e => { const b = e.target.closest("[data-id]"); if (b) { e.preventDefault(); if (st.kind === "wrist") st.kind = "round"; show(b.dataset.id); } };
$("#moreRows").onclick = () => { st.all = !st.all; rail(); };


/* 화면 */
let lock; async function awake() { try { if (!lock || lock.released) lock = await navigator.wakeLock?.request("screen"); } catch {} }
addEventListener("pointerdown", awake, { once: true }); document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && lock && awake());
const mm = () => $$(".mm").forEach(e => e.style.width = e.dataset.w * K() + "px");
addEventListener("resize", () => { if (st.by !== "card" && st.step) { const s = measure(); Object.assign(st, { k: s.k, sure: s.sure, by: s.by }); } words(); scene(); });
visualViewport?.addEventListener("resize", () => { $("#zoomed").hidden = Math.abs(visualViewport.scale - 1) < .02; });
lockStage(stage, () => st.step < 2); secondFinger($("#app"));

function begin() { // 늘 겹쳐진 시계로 시작한다. 처음이면 예시 36 mm, 다시 오면 저장한 크기와 이번 주 늘어난 시계
  const k = qp.get("m") && qp.get("m") + "." + (qp.get("s") || ""), pk = qp.get("pick"), f = qp.get("q");
  st.step = 2; if (!st.real && st.kind !== "round") { st.kind = "round"; st.own = EX; }
  if (pk) st.picks = pk.split("~").filter(find).slice(0, 3);
  if (k && find(k)) { const x = find(k); st.f = ""; list = D.models; st.i = list.indexOf(x.m); st.s = x.m.v.indexOf(x.v); }
  else if (st.real && !D.seed && fresh().length && !f) filter("fresh");
  else { filter(qOf(f) ? f : D.start); const i = st.real ? 0 : list.findIndex(x => x.key === "khaki-field"); if (i > 0 && !f) { st.i = i; nearest(); } }
}
begin(); mm(); draw();
loadList("data/app.json", $("#loadMsg"), data => { const was = id(); D = data; list = D.models; st.picks = st.picks.filter(find); if (st.moved) { const x = find(was); filter(st.f); if (!list.includes(x.m)) { st.f = ""; list = D.models; } st.i = list.indexOf(x.m); st.s = x.m.v.indexOf(x.v); } else begin(); draw(); });
addEventListener("click", () => st.moved = true, { once: true, capture: true });
