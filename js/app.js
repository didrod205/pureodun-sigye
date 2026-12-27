import { watch } from "./draw.js?v=4";
import { guess, fromCard, toPx, r1, CARD_H } from "./scale.js";
import { loadList } from "./load.js";
const $ = s => document.querySelector(s);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const qp = new URLSearchParams(location.search);
const st = { pxmm: store.get("pxmm") || guess(navigator.userAgent, devicePixelRatio), cal: !!store.get("pxmm"),
  mode: "watch", own: +qp.get("now") || store.get("own") || 38, wrist: store.get("wrist") || 54, measured: !!store.get("own"),
  i: 0, s: 0, picks: store.get("picks") || [], q: "", all: false };
let D = null, list = [];

/* 그리기: viewBox 를 화면 mm 로 잡으므로 그림의 1 은 늘 1 mm */
const m = () => list[st.i], v = () => m().v[st.s];
function scene() {
  const box = $("#stage"), W = box.clientWidth / st.pxmm, H = box.clientHeight / st.pxmm, wr = st.mode === "wrist";
  const svg = $("#scene"); svg.setAttribute("viewBox", `${-W / 2} ${-H / 2} ${W} ${H}`);
  let rule = "";
  for (let i = 0; i <= Math.floor(H); i++) rule += `<path d="M${-W / 2} ${-H / 2 + i}h${i % 10 ? (i % 5 ? 1.2 : 2) : 3}"/>${i && i % 10 === 0 ? `<text x="${-W / 2 + 3.6}" y="${-H / 2 + i + .8}">${i}</text>` : ""}`;
  const rec = m() ? `<g id="rec"${wr ? ' transform="rotate(-90)"' : ""}>${watch(v(), m().shape)}</g>` : `<g id="rec">${$("#rec").innerHTML}</g>`;
  const a = wr ? st.wrist / 2 : st.own / 2;
  const mark = wr ? `<path class="own solid" d="M${-a} ${-H / 2}V${H / 2}M${a} ${-H / 2}V${H / 2}"/>` : `<circle class="own" r="${a}"/>`;
  svg.innerHTML = `${wr ? "" : `<g class="rule">${rule}</g>`}${rec}${mark}`;
}
function words() {
  const wr = st.mode === "wrist", val = wr ? st.wrist : st.own;
  $("#ask").innerHTML = wr ? "휴대폰을 손목과<br>나란히 올려 보세요" : "그 사람이 풀어 둔 시계를<br>빨간 원에 올려 보세요";
  $("#note").textContent = wr ? "빨간 두 선이 손목 너비입니다." : "검은 선이 AI가 추천한 시계의 실물 크기입니다.";
  $("#ownLab").textContent = wr ? "빨간 선을 손목 양쪽에 맞추세요" : "빨간 원을 시계 둘레에 맞추세요";
  $("#ownOut").textContent = val + " mm"; const r = $("#own"); r.min = wr ? 38 : 18; r.max = wr ? 80 : 52; r.value = val;
  $("#calState").textContent = st.cal ? "실물 크기" : "추정 크기";
  $("#nearH").textContent = `지름 ${st.own} mm와 가까운 추천 시계`;
  document.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === st.mode));
  if (!m()) return;
  const d = r1(v().w - st.own), side = m().shape === "round" ? "지름이" : "가로가";
  let t;
  if (wr) {
    const left = v().h ? r1(st.wrist - v().h) : null;
    t = left === null ? "제조사가 세로 길이를 적지 않아 <b>케이스만</b> 그렸습니다" : left >= 0 ? `세로 ${v().h} mm, 양쪽 합쳐 <b>${left} mm 남습니다</b>` : `세로 ${v().h} mm, 손목 밖으로 <b>${-left} mm 나옵니다</b>`;
  } else t = d === 0 ? `지금 시계와 <b>${side} 같습니다</b>` : `지금 시계보다 ${side} <b>${Math.abs(d)} mm ${d > 0 ? "큽니다" : "작습니다"}</b>`;
  $("#say").innerHTML = t;
  $("#wName").textContent = m().name;
  const x = v(); $("#wDim").innerHTML = `${x.rep}<br>가로 ${x.w}${x.h ? `, 세로 ${x.h}` : ""}${x.t ? `, 두께 ${x.t}` : ""} mm${x.g ? `, ${x.g} g` : ""}`;
  $("#sizes").innerHTML = m().v.map((y, i) => `<button type="button" data-i="${i}" aria-pressed="${i === st.s}">${label(y)}</button>`).join("");
  $("#wCnt").innerHTML = `${D.weekKo} 주, AI 답 ${D.answers}편 가운데 ${m().cur}편에 나온 이름 <a href="${m().url}" target="_blank" rel="noopener">GenRank에서 보기</a>`;
  $("#keep").textContent = st.picks.includes(id()) ? "후보에서 빼기" : "후보에 담기";
}
const label = y => /^[\d.]+$/.test(y.s) ? y.s + " mm" : y.s;
const id = () => m().key + "." + v().s;
const find = k => { const p = k.indexOf("."), a = D.models.find(x => x.key === k.slice(0, p)); const b = a && a.v.find(y => y.s === k.slice(p + 1)); return b && { m: a, v: b }; };
const full = x => x.m.name + (x.m.v.length > 1 ? " " + label(x.v) : "");
const diff = x => { const d = r1(x.v.w - st.own); return d === 0 ? "같음" : d > 0 ? `+${d}` : `−${-d}`; };
function rail() {
  let a = D.models.filter(x => !st.q || x.qs.includes(st.q)).flatMap(x => x.v.map(y => ({ m: x, v: y })));
  const total = a.length; a.sort((p, q) => Math.abs(p.v.w - st.own) - Math.abs(q.v.w - st.own));
  if (!st.all) a = a.slice(0, 8);
  a.sort((p, q) => p.v.w - q.v.w);
  $("#railBox").innerHTML = `<ol class="rail" style="--now:${toPx(st.own, st.pxmm)}px">${a.map(x => `<li><button type="button" data-id="${x.m.key}.${x.v.s}"><span class="nm">${x.m.name}${x.m.v.length > 1 ? ` <i>${label(x.v)}</i>` : ""}</span><span class="mmv">${x.v.w} mm <b>${diff(x)}</b></span><span class="bar" style="width:${toPx(x.v.w, st.pxmm)}px"></span></button></li>`).join("")}</ol>`;
  const b = $("#moreRows"); b.hidden = total <= 8; b.textContent = st.all ? "가까운 8개만 보기" : `추천 시계 ${total}개 모두 보기`;
}
function picks() {
  const a = st.picks.map(find).filter(Boolean); $("#picked").hidden = !a.length;
  $("#pickList").innerHTML = a.map(x => `<li><button type="button" data-id="${x.m.key}.${x.v.s}">${full(x)}<span>가로 ${x.v.w} mm, 지금 시계와 ${diff(x)}</span></button><a href="${x.v.url}" target="_blank" rel="noopener">제조사 쪽</a></li>`).join("");
}
function draw() { scene(); words(); if (D) { rail(); picks(); } }
function show(k, up) { const x = find(k); if (!x) return; if (!list.includes(x.m)) list = D.models; st.i = list.indexOf(x.m); st.s = x.m.v.indexOf(x.v); draw(); if (up) scrollTo({ top: 0, behavior: "smooth" }); }
function step(n) { if (!list.length) return; st.i = (st.i + n + list.length) % list.length; nearest(); draw(); }
function nearest() { const a = m().v.map(y => Math.abs(y.w - st.own)); st.s = a.indexOf(Math.min(...a)); }
function setOwn(n) {
  if (st.mode === "wrist") { st.wrist = Math.min(80, Math.max(38, n)); store.set("wrist", st.wrist); }
  else { st.own = Math.min(52, Math.max(18, n)); st.measured = true; store.set("own", st.own); }
  draw();
}
let tm; function toast(t) { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(tm); tm = setTimeout(() => e.hidden = true, 4000); }
const link = (keys) => { const u = new URL(location.pathname, location.origin); const x = find(keys[0]); u.searchParams.set("m", x.m.key); u.searchParams.set("s", x.v.s); u.searchParams.set("now", st.own); if (keys.length > 1) u.searchParams.set("pick", keys.join("~")); return u.href; };
async function send(keys) {
  const url = link(keys), text = `${full(find(keys[0]))}, 지금 시계(${st.own} mm)와 견준 실물 크기. 카드로 화면을 맞추고 보세요.`;
  if (navigator.share) { try { await navigator.share({ title: "풀어 둔 시계", text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  await copy(url, "링크를 복사했습니다. 받은 사람 화면에도 같은 크기로 뜹니다.");
}
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { prompt("길게 눌러 복사하세요", t); } }

/* 손잡이 */
$("#own").oninput = e => setOwn(+e.target.value);
$("#less").onclick = () => setOwn((st.mode === "wrist" ? st.wrist : st.own) - .5);
$("#more").onclick = () => setOwn((st.mode === "wrist" ? st.wrist : st.own) + .5);
$("#prevW").onclick = () => step(-1); $("#nextW").onclick = () => step(1);
document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { st.mode = b.dataset.mode; draw(); awake(); });
$("#sizes").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { st.s = +b.dataset.i; draw(); } };
$("#railBox").onclick = e => { const b = e.target.closest("[data-id]"); if (b) { e.preventDefault(); st.mode = "watch"; show(b.dataset.id, true); } };
$("#pickList").onclick = e => { const b = e.target.closest("[data-id]"); if (b) show(b.dataset.id, true); };
$("#moreRows").onclick = () => { st.all = !st.all; rail(); };
$("#qsel").onchange = e => { st.q = e.target.value; st.all = false; list = D.models.filter(x => !st.q || x.qs.includes(st.q)); st.i = 0; if (list.length) nearest(); draw(); };
$("#keep").onclick = () => { if (!m()) return; const k = id(), had = st.picks.includes(k); st.picks = had ? st.picks.filter(x => x !== k) : [...st.picks, k]; store.set("picks", st.picks); draw(); toast(had ? "후보에서 뺐습니다." : `후보 ${st.picks.length}개. 바로 아래에 모았습니다.`); };
$("#send").onclick = () => m() && send([id()]);
$("#sendAll").onclick = () => st.picks.length && send(st.picks);
$("#memo").onclick = () => copy(`선물할 시계 후보\n지금 차는 시계 지름: ${st.own} mm (${st.cal ? "카드로 맞춘 화면에서 잼" : "화면을 맞추지 않아 어림한 값"})\n` + st.picks.map(find).filter(Boolean).map(x => `- ${full(x)} (${x.v.rep}), 가로 ${x.v.w} mm, 지금 시계와 ${diff(x)}`).join("\n") + "\n실물로 보고 같은 크기인지 확인하고 싶습니다.", "쪽지를 복사했습니다. 매장이나 판매자에게 붙여 넣으세요.");
$("#ics").onclick = () => {
  const d = $("#gday").value; if (!d) return toast("선물할 날을 먼저 고르세요.");
  const s = d.replace(/-/g, ""), names = st.picks.map(find).filter(Boolean).map(full).join(", ");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//pureodun-sigye//KO", "BEGIN:VEVENT", `UID:${s}-${Date.now()}@pureodun-sigye`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${s}`, "SUMMARY:시계 선물하는 날", `DESCRIPTION:후보 ${names}\\n${link(st.picks)}`, "BEGIN:VALARM", "TRIGGER:-P14D", "ACTION:DISPLAY", "DESCRIPTION:시계 주문할 때입니다", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "gift-watch.ics"; a.click(); toast("일정 파일을 만들었습니다. 열면 2주 전에 알려 줍니다.");
};

/* 카드로 맞추기 */
const cal = $("#cal"); let cardPx = 0;
const card = px => { cardPx = px; $("#card").style.width = px + "px"; $("#calR").value = px; };
$("#calOpen").onclick = () => { cal.showModal(); $("#calR").max = Math.min(420, $("#cal").clientWidth - 40); card(st.pxmm * CARD_H); };
$("#calR").oninput = e => card(+e.target.value);
$("#calOk").onclick = () => { st.pxmm = fromCard(cardPx); st.cal = true; store.set("pxmm", st.pxmm); cal.close(); draw(); toast("맞췄습니다. 이제 실물 크기입니다. 이 휴대폰에만 저장했습니다."); };
$("#calNo").onclick = () => cal.close();

/* 시계를 올려 둔 동안 화면이 꺼지지 않게 */
let lock; async function awake() { try { if (!lock || lock.released) lock = await navigator.wakeLock?.request("screen"); } catch {} }
addEventListener("pointerdown", awake, { once: true }); document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && lock && awake());
addEventListener("resize", scene);

draw();
loadList("data/app.json", $("#loadMsg"), data => {
  D = data; list = D.models;
  document.querySelectorAll(".mm").forEach(e => e.style.width = e.dataset.w * st.pxmm + "px");
  const pk = qp.get("pick"); if (pk) st.picks = pk.split("~").filter(find);
  const asked = qp.get("m") && find(qp.get("m") + "." + (qp.get("s") || ""));
  if (asked) show(qp.get("m") + "." + qp.get("s")); else { st.i = Math.max(0, list.findIndex(x => x.key === "prx")); nearest(); draw(); }
  const seen = store.get("week");
  if (qp.get("now")) toast(`받은 링크: 지금 시계 ${st.own} mm에 맞춰 두었습니다.`);
  else if (st.measured) {
    const near = D.models.filter(x => x.cur > x.prev && x.v.some(y => Math.abs(y.w - st.own) <= 1));
    $("#note").textContent = `지난번에 맞춘 ${st.own} mm입니다. ${seen && seen < D.week ? "새 측정에서" : "지난주보다"} 더 자주 나온 시계 중 1 mm 안은 ${near.length}종${near[0] ? `(${near[0].name}${near.length > 1 ? " 등" : ""})` : ""}.`;
  }
  store.set("week", D.week);
});
