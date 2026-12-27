import { watch, outline, side } from "./draw.js?v=5";
import { scaleOf, fromCard, toPx, r1, CARD_H } from "./scale.js?v=5";
import { loadList } from "./load.js?v=5";
import { lockStage, secondFinger } from "./touch.js?v=5";
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const qp = new URLSearchParams(location.search), still = matchMedia("(prefers-reduced-motion:reduce)");
const measure = () => scaleOf(store.get("pxmm"), navigator.userAgent, screen.width, screen.height, devicePixelRatio, innerWidth);
const saved = store.get("own"), sc = measure();
const st = { k: sc.k, sure: sc.sure, by: sc.by, step: 1, kind: store.get("kind") || "round", own: saved || 38, ownH: store.get("ownH") || 44, wrist: store.get("wrist") || 54,
  real: !!saved, touched: !!saved, i: 0, s: 0, picks: (store.get("picks") || []).slice(0, 3), sel: 0, done: null, q: "", all: false, week: false };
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
const opt = x => ({ dig: x.dig, smart: x.smart });
const nowWord = () => st.real ? "지금 시계" : `예시 ${st.own} mm`;
const diff = y => { const d = r1(y.w - st.own); return !st.sure ? "" : d === 0 ? "같음" : `${Math.abs(d)} mm ${d > 0 ? "큼" : "작음"}`; };
const compare = y => { const d = r1(y.w - st.own); return !st.sure ? `가로 ${y.w} mm 시계예요` : d === 0 ? `${nowWord()}와 가로가 같아요` : `${nowWord()}보다 ${Math.abs(d)} mm ${d > 0 ? "커요" : "작아요"}`; };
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
  const y = H / 2 - 7.2, line = (l, yy, c, t) => `<path class="dim ${c}" d="M${-l / 2} ${yy - .9}v1.8M${l / 2} ${yy - .9}v1.8M${-l / 2} ${yy}H${l / 2}"/><text class="dimt ${c}" x="0" y="${yy + .85}" text-anchor="middle">${t}</text>`;
  return `<rect class="wipe" x="${-W / 2}" y="${y - 2.2}" width="${W}" height="12"/>` + line(w, y, "", `${r1(w)}`) + line(st.own, y + 4, "rd", st.sure ? `${st.real ? "지금" : "예시"} ${st.own}` : st.real ? "지금 시계" : "예시 시계");
};
function scene() {
  const box = $("#stage"), W = box.clientWidth / st.k, H = box.clientHeight / st.k, svg = $("#scene"); if (!W || !H) return;
  svg.setAttribute("viewBox", `${-W / 2} ${-H / 2} ${W} ${H}`);
  let o = grid(W, H);
  if (st.step === 0) {
    const y = Math.max(-H / 2 + 3, -42.8), cy = Math.min(y + 42.8, (y + H / 2) / 2);
    o += `<g class="ghost" transform="translate(0 ${cy})">${watch({ w: 38, h: 45, t: 11 }, "round", { len: 90 })}</g><rect class="cardline" x="${-CARD_H / 2}" y="${y}" width="${CARD_H}" height="85.6" rx="3.2"/><text class="tk" x="0" y="${y + 5.6}" text-anchor="middle">카드를 세워서 여기에</text>`;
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
      o += `<g transform="translate(${dx} 0)">${bars(W * 2, H, c.w)}</g>`;
      if (room) o += `<g transform="translate(${dx + big / 2 + 3.4 + t / 2} ${dy})"><rect class="wipe" x="${-t / 2 - .6}" y="${-(c.h || c.w) / 2 - 1}" width="${t + 1.2}" height="${(c.h || c.w) + 2}"/>${side(c, x.shape)}</g><text class="dimt" x="${dx + big / 2 + 3.4 + t / 2}" y="${H / 2 - 6.35}" text-anchor="middle">두께 ${r1(t)}</text>`;
    }
  } else if (st.step === 3 && !st.done) {
    const a = st.picks.map(find).filter(Boolean), s = a[st.sel]; let tags = "";
    if (s) o += `<g transform="translate(-4 0)"><g class="soft">${watch(s.v, s.m.shape, { len: 90, ...opt(s.m) })}</g>${a.map((x, i) => {
      const r = x.v.w / 2, h = (x.v.h || x.v.w) / 2, yy = [-9, 0, 9][i + (a.length === 1 ? 1 : 0)], xx = x.m.shape === "round" ? Math.sqrt(r * r - yy * yy) : r, X = W / 2 - 1.5;
      tags += `<path class="lead${i === st.sel ? " on" : ""}" d="M${xx} ${yy}H${X}"/><circle class="tag${i === st.sel ? " on" : ""}" cx="${X}" cy="${yy}" r="2.5"/><text class="tagt${i === st.sel ? " on" : ""}" x="${X}" y="${yy + 1}" text-anchor="middle">${i + 1}</text>`;
      return outline(x.v, x.m.shape, i === st.sel ? "pick on" : "pick"); }).join("")}${st.kind === "wrist" ? "" : own("own", true)}${tags}</g>`;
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

/* 글 */
const calText = () => st.by === "card" ? "카드로 맞춘 실물 크기" : st.by === "spec" ? "아이폰 화면 사양으로 맞춤" : "아직 어림 크기";
function words() {
  const W = st.kind === "wrist", x = m(), y = v(); let h = "", n = "";
  if (st.step === 0) { h = "그 사람이 풀어 둔 시계,<br>먼저 카드로 화면을 맞춰요"; n = "카드 폭에 맞추면 시계가 실물 크기로 보여요."; }
  else if (st.step === 1) { h = W ? "휴대폰 옆에 손목을<br>나란히 대 보세요" : `그 사람이 풀어 둔 시계를<br>빨간 ${st.kind === "square" ? "네모" : "원"}에 올려 보세요`;
    n = W ? (wristAt($("#stage").clientWidth / st.k).fit ? "빨간 두 선을 손목 양쪽 끝에 맞추세요." : wristAt($("#stage").clientWidth / st.k).out > 0 ? "화면보다 넓은 손목은 줄자로 잰 값을 맞추세요." : "손목 왼쪽 끝을 화면 왼쪽 가장자리에 대세요.") : "줄은 양옆으로 눕히고, 긁힘이 걱정되면 얇은 비닐을 까세요."; }
  else if (st.step === 2) {
    let big = compare(y), sub = st.sure ? `${dims(y)}${y.g ? `, ${y.g} g` : ""}` : "카드로 맞추면 지금 시계와 얼마나 다른지 나와요.";
    if (W) { const left = y.hk === "lug" ? r1(st.wrist - y.h) : null;
      big = left === null || !st.sure ? (y.h ? `세로 ${y.h} mm 시계예요` : "세로 길이가 없는 시계예요") : left >= 0 ? `손목에 ${left} mm 남아요` : `손목 밖으로 ${-left} mm 나와요`;
      sub = left === null ? "제조사가 러그 끝에서 끝까지를 적지 않아 남는 폭은 비웠어요." : `러그 끝에서 끝까지 ${y.h} mm, 손목 ${st.wrist} mm`; }
    h = `<small>${full({ m: x, v: y })}</small>${big}`; n = sub; }
  else if (st.done) { h = `<small>이 시계로 정했어요</small>${full(find(st.done))}`; n = "가게나 판매자에게 이 쪽지를 보여 주세요."; }
  else { const c = st.picks.length; h = c > 1 ? `후보 ${c}개를<br>실물 크기로 겹쳤어요` : c ? "후보 하나를<br>담아 두었어요" : "아직 담은 후보가<br>없어요"; n = c ? "번호를 누르면 그 시계가 앞으로 나옵니다." : "보기에서 셋까지 담아 겹쳐 볼 수 있어요."; }
  $("#ask").innerHTML = h; $("#note").textContent = n;
  $("#app").dataset.step = st.step; $("#app").dataset.kind = st.kind; $("#app").dataset.done = st.done ? 1 : "";
  $$("#steps button").forEach(b => b.dataset.go == st.step ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
  $("#nPick").textContent = st.picks.length || "";
  for (let i = 0; i < 4; i++) $("#p" + i).hidden = i !== st.step;
  /* 재기 */
  $$("[data-kind-to]").forEach(b => b.setAttribute("aria-pressed", b.dataset.kindTo === st.kind));
  const val = st[KEYS[st.kind]], r = $("#own"); r.min = W ? 38 : 18; r.max = W ? 80 : 52; r.value = val; r.setAttribute("aria-label", W ? "손목 너비" : st.kind === "square" ? "짧은 쪽 길이" : "시계 지름");
  $("#ownOut").textContent = (st.sure ? "" : "어림 ") + val + (st.kind === "square" ? ` x ${st.ownH}` : "") + " mm";
  $("#rowH").hidden = st.kind !== "square"; $("#ownH").value = st.ownH;
  $("#go2").textContent = W ? "이 손목에 놓아 보기" : "시계를 치우고 보기"; $("#sample").hidden = W;
  $$(".calTxt").forEach(e => e.textContent = calText()); $$(".calGo").forEach(e => e.textContent = st.sure ? "다시 맞추기" : "카드로 맞추기");
  /* 보기 */
  $("#wName").textContent = x.name; $("#wWon").textContent = y.won ? won(y.won) : "";
  $("#sizes").innerHTML = x.v.length > 1 ? x.v.map((z, i) => `<button type="button" data-i="${i}" aria-pressed="${i === st.s}">${label(z)}</button>`).join("") : `<span>${label(y).includes("mm") ? label(y) : y.w + " mm"} 한 가지</span>`;
  $("#wCnt").innerHTML = `${D.weekKo.slice(6)} 주 AI 답 ${D.answers}편 중 ${x.cur}편, 우리가 센 수. <a href="${x.url}" target="_blank" rel="noopener">GenRank</a>`;
  $("#keep").textContent = st.picks.includes(id()) ? "후보에서 빼기" : `후보에 담기 ${st.picks.length}/3`;
  $("#maker").href = y.wonUrl || y.url;
}
function rail() {
  let a = flat().filter(x => !st.q || x.m.qs.includes(st.q)); const total = a.length;
  a.sort((p, q) => Math.abs(p.v.w - st.own) - Math.abs(q.v.w - st.own)); if (!st.all) a = a.slice(0, 8); a.sort((p, q) => p.v.w - q.v.w);
  $("#nearH").textContent = `${st.own} mm와 가까운 추천 시계`;
  $("#railBox").innerHTML = `<ol class="rail" style="--now:${toPx(st.own, st.k)}px">${a.map(x => `<li><button type="button" data-id="${x.m.key}.${x.v.s}"><span class="nm">${x.m.name}${x.m.v.length > 1 ? ` <i>${label(x.v)}</i>` : ""}</span><span class="mmv">${x.v.w} mm <b>${diff(x.v)}</b></span><span class="bar" style="width:${toPx(x.v.w, st.k)}px"></span></button></li>`).join("")}</ol>`;
  const b = $("#moreRows"); b.hidden = total <= 8; b.textContent = st.all ? "가까운 8개만 보기" : `크기 ${total}가지 모두 보기`;
}
/* 이번 주 답에 더 늘어난 시계 가운데 이 크기와 1 mm 안. 다시 올 이유 */
const fresh = () => D.models.filter(x => x.cur > x.prev).flatMap(x => { const y = [...x.v].sort((p, q) => Math.abs(p.w - st.own) - Math.abs(q.w - st.own))[0]; return Math.abs(y.w - st.own) <= 1 ? [{ m: x, v: y }] : []; }).sort((a, b) => (b.m.cur - b.m.prev) - (a.m.cur - a.m.prev));
function strip() {
  if (st.kind === "wrist" || D.seed || st.step === 0 || st.step === 3) { $("#fresh").hidden = true; return; }
  const a = fresh(); $("#fresh").hidden = false;
  $("#freshT").innerHTML = `이번 주 답에 늘어난 시계, <b>${st.real ? "" : "예시 "}${st.own} mm</b>와 1 mm 안 ${a.length}종`;
  $("#freshL").innerHTML = a.map(x => `<button type="button" data-id="${x.m.key}.${x.v.s}">${x.m.name}<i>${x.v.w}</i></button>`).join("") || `<span>${D.weekKo} 측정에는 없어요. 다음 일요일 측정 뒤 다시 보세요.</span>`;
}
function picks() {
  const a = st.picks.map(find).filter(Boolean); if (st.sel >= a.length) st.sel = 0;
  $("#pickList").innerHTML = a.map((x, i) => `<li><button type="button" data-sel="${i}" aria-pressed="${i === st.sel}"><em>${i + 1}</em><span>${full(x)}<i>${x.v.w} mm${st.sure && st.kind !== "wrist" ? `, ${diff(x.v)}` : ""}${x.v.won ? `, ${won(x.v.won)}` : ""}</i></span></button><button type="button" class="x" data-drop="${i}" aria-label="${full(x)} 빼기">빼기</button></li>`).join("");
  $("#none").hidden = !!a.length; $("#pickOn").hidden = !a.length || !!st.done; $("#doneOn").hidden = !st.done; $("#pickList").hidden = !!st.done;
  if (a[st.sel]) $("#decide").textContent = `${a[st.sel].m.name}로 정하기`.replace(/([가-힣])로 /, (_, c) => { const j = (c.charCodeAt(0) - 0xac00) % 28; return c + (j && j !== 8 ? "으로 " : "로 "); });
  $("#slip").hidden = !(st.step === 3 && st.done); $("#scene").style.visibility = st.step === 3 && st.done ? "hidden" : "";
  if (st.done) { const x = find(st.done), y = x.v, hh = Math.max(x.m.shape === "round" ? y.w : y.h || y.w, st.kind === "square" ? st.ownH : st.own) + 5, R = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
    $("#slip").innerHTML = `<div class="paper"><p class="pt">시계 선물 쪽지</p><svg class="mini" viewBox="-26 ${-hh / 2} 52 ${hh}" style="width:${52 * st.k}px" aria-hidden="true">${watch(y, x.m.shape, { len: 40, ...opt(x.m) })}${st.kind === "wrist" ? "" : own("own", true)}</svg><dl>${R("모델", full(x))}${R("품번", y.rep)}${R("크기", dims(y))}${y.won ? R("공식 가격", won(y.won) + `<i>제조사 사이트, ${D.checkedKo}</i>`) : ""}${st.kind === "wrist" ? "" : R("지금 시계", `<b class="r">${st.sure ? "" : "어림 "}${st.own}${st.kind === "square" ? ` x ${st.ownH}` : ""} mm</b><i>${st.real ? "휴대폰 화면에 대고 잰 값" : "예시 값"}</i>`)}</dl></div>`; }
}
function draw(move) { words(); if (!move) { cancelAnimationFrame(raf); cur = { ...v() }; } picks(); strip(); rail(); move ? morph() : scene(); }

/* 옮겨 다니기 */
function go(n) { if (n === 1 || n === 0) st.done = null; if (n === 2 && st.step === 1) { nearest(); if (st.kind === "wrist" && v().hk !== "lug") { const a = list.find(x => x.v.some(y => y.hk === "lug")); if (a) { st.i = list.indexOf(a); nearest(); if (v().hk !== "lug") st.s = a.v.findIndex(y => y.hk === "lug"); } } } st.step = n; draw(); scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" }); awake(); }
function show(k) { const x = find(k); if (!x) return; if (!list.includes(x.m)) list = D.models; const was = st.step === 2; st.i = list.indexOf(x.m); st.s = x.m.v.indexOf(x.v); st.done = null; st.step = 2; draw(was); scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" }); }
function nearest() { const a = m().v.map(y => Math.abs(y.w - st.own)); st.s = a.indexOf(Math.min(...a)); }
function step(n) { st.i = (st.i + n + list.length) % list.length; nearest(); draw(true); }
function touch() { if (!st.touched) { st.touched = true; $("#demo")?.classList.add("off"); } }
function setVal(n) {
  const lo = st.kind === "wrist" ? 38 : 18, hi = st.kind === "wrist" ? 80 : 52, k = KEYS[st.kind]; st[k] = Math.min(hi, Math.max(lo, Math.round(n * 2) / 2)); if (st.kind !== "wrist") st.real = true; st.touched = true; store.set(k, st[k]); store.set("kind", st.kind); light();
}
function light() { words(); scene(); strip(); rail(); }
let tm; function toast(t) { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(tm); tm = setTimeout(() => e.hidden = true, 4200); }

/* 맞추기 */
$("#calR").oninput = e => { st.k = fromCard(+e.target.value); scene(); };
const openCal = () => { $("#calR").value = st.k * CARD_H; st.back = st.step; go(0); };
$("#calOk").onclick = () => { st.k = fromCard(+$("#calR").value); st.sure = true; st.by = "card"; store.set("pxmm", st.k); mm(); go(st.back > 1 ? st.back : 1); toast("맞췄습니다. 이제 실물 크기입니다."); };
$("#calNo").onclick = () => { const s = measure(); Object.assign(st, { k: s.k, sure: s.sure, by: s.by }); go(st.back > 1 ? st.back : 1); };
$$(".calGo").forEach(b => b.onclick = openCal);
$$("#steps button").forEach(b => b.onclick = () => b.dataset.go === "0" ? openCal() : go(+b.dataset.go));

/* 재기 */
$("#own").oninput = e => setVal(+e.target.value);
$("#ownH").oninput = e => { st.ownH = +e.target.value; st.real = st.touched = true; store.set("ownH", st.ownH); store.set("own", st.own); store.set("kind", "square"); light(); };
$("#less").onclick = () => setVal(st[KEYS[st.kind]] - .5); $("#more").onclick = () => setVal(st[KEYS[st.kind]] + .5);
$$("[data-kind-to]").forEach(b => b.onclick = () => { st.kind = b.dataset.kindTo; if (st.kind === "square" && !st.real) { st.own = 30; st.ownH = 38; } if (st.kind === "round" && !st.real) st.own = 38; draw(); });
$("#go2").onclick = () => { if (st.kind !== "wrist") { st.real = st.touched = true; store.set("own", st.own); store.set("ownH", st.ownH); } store.set("kind", st.kind); go(2); };
$("#sample").onclick = () => go(2);

/* 보기 */
$("#prevW").onclick = () => step(-1); $("#nextW").onclick = () => step(1);
$("#sizes").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { st.s = +b.dataset.i; draw(true); } };
$("#keep").onclick = () => {
  const k = id(), had = st.picks.includes(k);
  if (!had && st.picks.length >= 3) return toast("셋까지 담을 수 있어요. 정하기에서 하나를 빼 주세요.");
  st.picks = had ? st.picks.filter(x => x !== k) : [...st.picks, k]; store.set("picks", st.picks); words(); picks();
  toast(had ? "후보에서 뺐어요." : st.picks.length < 3 ? `${st.picks.length}개 담았어요. 위 ‘정하기’에서 겹쳐 봅니다.` : "셋을 다 담았어요. 위 ‘정하기’에서 겹쳐 보세요.");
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
const memo = () => { const x = find(st.done), y = x.v; return `[시계 선물 쪽지]\n모델: ${full(x)}\n품번: ${y.rep}\n크기: ${dims(y)}\n${y.won ? `공식 가격: ${won(y.won)} (제조사 사이트, ${D.checkedKo} 확인)\n` : ""}${st.kind !== "wrist" && st.real ? `지금 차는 시계: 가로 ${st.sure ? "" : "어림 "}${st.own} mm (휴대폰 화면에 대고 잰 값)\n` : ""}제조사 페이지: ${y.wonUrl || y.url}`; };
$("#memo").onclick = () => copy(memo(), "쪽지를 복사했어요. 가게나 판매자에게 붙여 넣으세요.");
$("#send").onclick = async () => {
  const url = link(st.done), text = `${full(find(st.done))} 어때요? 카드로 화면을 맞추면 실물 크기로 보여요.`;
  if (navigator.share) { try { await navigator.share({ title: "풀어 둔 시계", text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  copy(url, "링크를 복사했어요. 받은 사람도 카드로 맞추면 실물 크기로 봅니다.");
};
$("#ics").onclick = () => {
  const d = $("#gday").value; if (!d) return toast("선물할 날을 먼저 고르세요.");
  const days = Math.floor((new Date(d + "T00:00") - Date.now()) / 864e5); if (days < 0) return toast("지난 날짜예요. 앞으로 올 날을 골라 주세요.");
  const before = days > 14 ? 14 : 1, s = d.replace(/-/g, ""), x = find(st.done), esc = t => t.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//pureodun-sigye//KO", "BEGIN:VEVENT", `UID:${s}-${Date.now()}@pureodun-sigye`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${s}`, `SUMMARY:${esc("시계 선물하는 날, " + full(x))}`, `DESCRIPTION:${esc(memo())}`, "BEGIN:VALARM", `TRIGGER:-P${before}D`, "ACTION:DISPLAY", "DESCRIPTION:시계 주문할 때입니다", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "gift-watch.ics"; a.click(); toast(before === 14 ? "일정 파일을 만들었어요. 2주 전에 알려 줍니다." : "2주가 안 남아 하루 전 알림으로 만들었어요.");
};

/* 아래 목록 */
for (const s of ["#railBox", "#freshL"]) $(s).onclick = e => { const b = e.target.closest("[data-id]"); if (b) { e.preventDefault(); if (st.kind === "wrist") st.kind = "round"; if (s === "#freshL") { list = fresh().map(x => x.m); } show(b.dataset.id); } };
$("#moreRows").onclick = () => { st.all = !st.all; rail(); };
$("#qsel").onchange = e => { st.q = e.target.value; st.all = false; list = D.models.filter(x => !st.q || x.qs.includes(st.q)); st.i = 0; nearest(); rail(); words(); if (st.step === 2) draw(); };

/* 화면 */
let lock; async function awake() { try { if (!lock || lock.released) lock = await navigator.wakeLock?.request("screen"); } catch {} }
addEventListener("pointerdown", awake, { once: true }); document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && lock && awake());
const mm = () => $$(".mm").forEach(e => e.style.width = e.dataset.w * st.k + "px");
addEventListener("resize", () => { if (st.by !== "card") { const s = measure(); if (st.step) Object.assign(st, { k: s.k, sure: s.sure, by: s.by }); } words(); scene(); });
visualViewport?.addEventListener("resize", () => { $("#zoomed").hidden = Math.abs(visualViewport.scale - 1) < .02; });
lockStage(stage, () => st.step < 2); secondFinger($("#app"));

function begin() { // 처음이면 맞추기나 재기, 다시 열면 바로 보기
  st.i = Math.max(0, list.findIndex(x => x.key === "prx")); nearest();
  const k = qp.get("m") && qp.get("m") + "." + (qp.get("s") || ""), pk = qp.get("pick");
  if (pk) st.picks = pk.split("~").filter(find).slice(0, 3);
  if (k && find(k)) { const x = find(k); st.i = list.indexOf(x.m); st.s = x.m.v.indexOf(x.v); st.step = 2; }
  else if (st.real) { const f = fresh()[0]; if (f) { st.i = list.indexOf(f.m); st.s = f.m.v.indexOf(f.v); } st.step = 2; }
  else if (!st.sure) st.step = 0;
  if (st.step === 0) $("#calR").value = st.k * CARD_H;
}
begin(); mm(); draw();
loadList("data/app.json", $("#loadMsg"), data => { const was = id(); D = data; list = D.models; st.picks = st.picks.filter(find); if (st.moved) { const x = find(was); st.i = list.indexOf(x.m); st.s = x.m.v.indexOf(x.v); } else begin(); draw(); });
addEventListener("click", () => st.moved = true, { once: true, capture: true });
