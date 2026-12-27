// data/*.json 으로 모든 쪽을 미리 만든다. 실행: node scripts/build.mjs
import fs from "fs";
import { IPHONES } from "../js/iphone.js";
import { watch, outline, lookOf } from "../js/draw.js";
const SITE = "https://didrod205.github.io/pureodun-sigye/", GR = "https://www.genrank.com/ko-kr/";
const V = "7"; // 정적 파일 캐시 번호
const root = new URL("../", import.meta.url);
const read = f => JSON.parse(fs.readFileSync(new URL("data/" + f, root)));
const put = (f, s) => { const u = new URL(f, root); fs.mkdirSync(new URL("./", u), { recursive: true }); fs.writeFileSync(u, s); };
const { models, checked } = read("dimensions.json"), qs = read("questions.json"), db = read("answers.json"), wrist = read("wrist.json");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const day = w => { const [y, m, d] = w.split("-").map(Number); return `${y}년 ${m}월 ${d}일`; };
const week = db.weeks[0], prev = db.weeks[1], span = `${day(db.weeks.at(-1))} 주부터 ${day(week)} 주까지`;
const R = db.rows, now = R.filter(r => r.w === week), nNow = now.length, nAll = R.length;
const ent = m => GR + "e/" + encodeURIComponent(m.entity), qurl = s => GR + "q/" + s, curl = c => GR + "c/" + c;
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const size = v => v.h && v.h !== v.w ? `${v.w} x ${v.h} mm` : `${v.w} mm`;
const hcell = v => v.hk === "lug" ? (v.hUrl ? ext(v.hUrl, v.h) : v.h) + "<br><small>러그 끝까지</small>" : v.h ? v.h + "<br><small>케이스</small>" : "없음";
const tab = v => /^[\d.]+$/.test(v.s) ? v.s + " mm" : v.s;

const M = models.map(m => {
  const all = R.filter(r => r.n[m.key]), cur = all.filter(r => r.w === week);
  return { ...m, url: ent(m), all: all.length, cur: cur.length, prev: all.filter(r => r.w === prev).length,
    told: m.sizes ? all.filter(r => r.n[m.key].length).length : null, qs: qs.filter(q => all.some(r => r.q === q.slug)).map(q => q.slug) };
}).filter(m => m.all).sort((a, b) => b.cur - a.cur || b.all - a.all);
const byKey = Object.fromEntries(M.map(m => [m.key, m]));
const multi = M.filter(m => m.sizes && !m.smart).sort((a, b) => b.all - a.all);
const pairs = multi.reduce((s, m) => s + m.all, 0), told = multi.reduce((s, m) => s + m.told, 0);
const flat = M.flatMap(m => m.v.map(v => ({ m, v })));

const head = (o) => `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${SITE}${o.path}"><meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:url" content="${SITE}${o.path}"><meta property="og:image" content="${SITE}og/${o.og}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${o.up}icon.svg" type="image/svg+xml"><link rel="preload" href="${o.up}fonts/Pretendard-SemiBold.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${o.up}css/style.css?v=${V}">
${o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld)}</script>` : ""}</head>`;
const foot = up => `<footer><p class="src">출처: ${ext("https://www.genrank.com/ko-kr", "GenRank.com")}. ${day(week)} 주 측정, 방법론 7.3. 치수는 제조사 공식 페이지, ${day(checked)} 확인.</p>
<p>시계 그림의 모양과 색은 단순화한 우리 그림이고 크기만 공식 치수입니다. 답에 자주 나온다고 더 좋은 시계라는 뜻은 아닙니다.</p>
<p>기획, 자료 조사, 코드, 글을 AI(Claude)가 만들었습니다.</p>
<nav aria-label="다른 페이지"><a href="${up}">실물 크기로 대 보기</a><a href="${up}facts/">세어 본 것</a><a href="${up}sources/">치수 출처와 한계</a><a href="https://github.com/didrod205/pureodun-sigye" target="_blank" rel="noopener">코드</a></nav></footer>`;
const rings = (m, k = 6.04) => { // 같은 이름의 여러 크기를 한 점에 겹친 그림
  const one = m.v.length === 1, W = Math.max(...m.v.map(v => v.w)) + (one ? 8 : 4), H = Math.max(...m.v.map(v => v.h || v.w)) + (one ? 16 : 4);
  const S = [...m.v].sort((a, b) => b.w - a.w);
  return `<svg class="rings mm" data-w="${W}" viewBox="${-W / 2} ${-H / 2} ${W} ${H}" style="width:${(W * k).toFixed(0)}px" role="img" aria-label="${esc(m.name)} ${m.v.map(v => size(v)).join(", ")} 겹친 윤곽">${m.v.length === 1 ? watch(m.v[0], m.shape, { len: H / 2 + 8, dig: m.dig, smart: m.smart, look: lookOf(m.key, m.smart) }) : `<g class="soft">${watch(S.at(-1), m.shape, { len: H / 2, dig: m.dig, smart: m.smart, look: lookOf(m.key, m.smart) })}</g>` + S.map((v, i) => {
    const h = v.h && m.shape !== "round" ? v.h : v.w, tw = [...v.s].reduce((n, c) => n + (c === "." ? .7 : /[0-9]/.test(c) ? 1.5 : 2.2), 0) / 2 + .8,
      lim = Math.max(0, v.w / 2 - tw), x = Math.max(-lim, Math.min(lim, S.length > 3 ? (i % 2 ? 9 : -9) : (i - (S.length - 1) / 2) * 8)); // 글자가 자기 윤곽 밖으로 나가지 않게
    return outline({ w: v.w, h }, m.shape) + `<text x="${x.toFixed(1)}" y="${((m.shape === "round" ? -Math.sqrt((v.w / 2) ** 2 - x ** 2) : -h / 2) + .8).toFixed(2)}" text-anchor="middle">${esc(v.s)}</text>`; }).join("")}</svg>`;
};
const rowsHtml = (list, up) => `<ol class="rail">${list.map(({ m, v }) => `<li data-id="${m.key}.${esc(v.s)}"><a href="${up}?m=${m.key}&amp;s=${encodeURIComponent(v.s)}"><span class="nm">${esc(m.name)}${/^[\d.]+$/.test(v.s) ? "" : ` <i>${esc(v.s)}</i>`}</span><span class="mmv">${v.w} mm</span><span class="bar" data-w="${v.w}" style="width:${(v.w * 6.04).toFixed(1)}px"></span></a></li>`).join("")}</ol>`;

/* 첫 화면: 예시 36 mm 위에 추천 시계를 겹친 채로 시작한다 */
const SHORT = { "fashion-watches-best-automatic-watches": "입문용 오토매틱", "fashion-watches-best-womens-watches": "여자 시계", "watches-everyday-wear-ko": "데일리", "watches-offer-value-money-ko": "가성비", "fashion-watches-transactional-luxury-watches": "200만원대", "fashion-watches-best-dress-watches": "정장", "fashion-watches-best-diver-watches": "다이버", "fashion-watches-best-luxury-watches-2": "명품", "electronics-wearables-best-general": "스마트워치", "electronics-wearables-best-general-3": "러닝용", "electronics-wearables-best-general-4": "스마트밴드", "electronics-wearables-best-general-5": "골프용" };
const own0 = 36, near0 = m => [...m.v].sort((p, q) => Math.abs(p.w - own0) - Math.abs(q.w - own0))[0];
const Q = Object.keys(SHORT).filter(k => qs.some(q => q.slug === k)).concat(qs.map(q => q.slug).filter(k => !SHORT[k])).map(k => ({ k, t: SHORT[k] || db.text[k], q: db.text[k], n: R.filter(r => r.q === k).length }));
const first = byKey["khaki-field"] || M[0], fv = near0(first), q0 = Q.find(q => first.qs.includes(q.k)).k;
const start = [...flat].filter(x => x.m.qs.includes(q0)).sort((a, b) => Math.abs(a.v.w - own0) - Math.abs(b.v.w - own0)).slice(0, 8).sort((a, b) => a.v.w - b.v.w);
const kh = byKey["khaki-field"]?.v.find(v => v.s === "42");
const pub = ({ key, name, shape, url, v, all, cur, prev, told, qs, dig, smart }) => ({ key, name, shape, url, v: v.map(({ hs, hUrl, ...x }) => x), all, cur, prev, told, qc: Object.fromEntries(qs.map(s => [s, R.filter(r => r.q === s && r.n[key]).length])), dig, smart });
const base = { week, prev, weekKo: day(week), checkedKo: day(checked), answers: nNow, all: nAll, q: Q };
const fresh = M.filter(m => m.cur > m.prev && Math.abs(near0(m).w - own0) <= 1);
const range = (id, min, max, val, lab) => `<input type="range" id="${id}" min="${min}" max="${max}" step="0.5" value="${val}" aria-label="${lab}">`;
const chev = d => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
const said = m => `AI 답 ${nAll}편 중 ${m.all}편에 나왔고${m.told == null ? "요" : `, 크기까지 적은 답은 ${m.told}편뿐이에요`}`.replace("나왔고요", "나왔어요");
put("index.html", head({ title: "풀어 둔 시계: 선물할 시계, 실물 크기로 대 보기", desc: "선물할 시계, 그 사람 시계 위에 대 보세요. 풀어 둔 시계로 크기를 재면 AI가 추천한 시계를 실물 크기로 겹쳐 보여 주고, 후보 셋을 견줘 가게에 보여 줄 쪽지까지 만듭니다.", path: "", og: "home", up: "", ld: { "@context": "https://schema.org", "@type": "WebApplication", name: "풀어 둔 시계", url: SITE, applicationCategory: "ShoppingApplication", operatingSystem: "Web", inLanguage: "ko", offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" } } }) + `
<body class="home">
<main>
<div id="app" data-step="2" data-kind="round">
<header><p class="logo">풀어 둔 시계</p><nav id="steps" aria-label="순서"><button type="button" data-go="1">재기</button><button type="button" data-go="2" aria-current="step">보기</button><button type="button" data-go="3">정하기<i id="nPick"></i></button></nav></header>
<div id="head" aria-live="polite"><h1 id="ask">선물할 시계, <br>그 사람 시계 위에 대 보세요</h1><p id="note">${esc(first.name)} ${esc(tab(fv))}, 예시보다 <b>${fv.w - own0} mm 커요</b></p></div>
<div id="tools"><button type="button" id="qBtn" aria-expanded="false" aria-controls="chips">${esc(Q.find(q => q.k === q0).t)}</button><button type="button" id="badge" class="calGo">어림 크기예요. 맞추기</button>
<div id="chips" role="group" aria-label="AI에게 물은 질문으로 거르기">${Q.map(q => `<button type="button" data-f="${q.k}" aria-pressed="${q.k === q0}">${esc(q.t)}</button>`).join("")}<button type="button" data-f="" aria-pressed="false">전체</button></div></div>
<div id="stage"><svg id="scene" viewBox="-32 -27 64 54" role="img" aria-label="${esc(first.name)} ${esc(tab(fv))} 위에 지금 시계 ${own0} mm 윤곽을 겹친 그림"><g transform="translate(0 -3)">${watch(fv, first.shape, { len: 60, look: lookOf(first.key) })}<circle class="own" r="${own0 / 2}"/></g></svg><div id="slip" hidden></div><p id="zoomed" role="status" hidden>화면이 확대됐어요. 두 손가락으로 되돌려야 실물 크기입니다.</p><p id="toast" role="status" hidden></p></div>
<div id="desk"><p id="loadMsg" role="alert" hidden></p>
<div id="p0" hidden><p class="lab">막대를 밀어 오른쪽 선을 카드 끝에</p>${range("calR", 180, 460, 326, "카드 너비")}<div id="calAsk" role="alert" hidden><p><b>카드 끝과 선이 딱 맞나요?</b> 막대를 아직 움직이지 않았어요.</p><div class="two"><button type="button" id="calYes" class="main">네, 딱 맞아요</button><button type="button" id="calMore" class="line">더 맞출게요</button></div></div><button type="button" id="calOk" class="main">맞췄어요</button><button type="button" id="calNo" class="sub">예시로 돌아가기</button></div>
<div id="p1" hidden><div class="lab"><div class="kinds" role="group" aria-label="잴 것"><button type="button" data-kind-to="round" aria-pressed="true">둥근 시계</button><button type="button" data-kind-to="square" aria-pressed="false">네모</button><button type="button" data-kind-to="wrist" aria-pressed="false">손목</button></div><output id="ownOut" for="own">${own0} mm</output></div>
<div class="dial"><button type="button" id="less" aria-label="0.5 mm 줄이기">−</button>${range("own", 18, 52, own0, "시계 지름")}<button type="button" id="more" aria-label="0.5 mm 키우기">+</button></div>
<div class="dial one" id="rowH" hidden><span>긴 쪽</span>${range("ownH", 18, 60, 44, "긴 쪽 길이")}</div>
<button type="button" id="go2" class="main">시계를 치우고 보기</button><button type="button" id="sample" class="sub">예시로 돌아가기</button></div>
<div id="p2"><div class="who"><div><h2 id="wName">${esc(first.name)}</h2><p id="wWon">${fv.won ? fv.won.toLocaleString("ko-KR") + "원<small>공식 가격</small>" : "공식 가격 확인 안 됨"}</p></div><button type="button" id="prevW" aria-label="앞 시계">${chev("M15 5l-7 7 7 7")}</button><button type="button" id="nextW" aria-label="다음 시계">${chev("M9 5l7 7-7 7")}</button></div>
<div id="sizes" role="group" aria-label="같은 이름의 다른 크기">${first.v.map((v, i) => `<button type="button" data-i="${i}" aria-pressed="${v === fv}">${esc(tab(v))}</button>`).join("")}</div>
<div class="spec"><p id="wDim"><i>크기</i><span>가로 ${fv.w}${fv.h ? `, 세로 ${fv.h}` : ""}${fv.t ? `, 두께 ${fv.t}` : ""} mm</span></p>
<p id="wCnt"><i>AI 답</i><span>${said(first).replace(/^AI 답 /, "")}. ${ext(first.url, "GenRank")}</span></p>
<p id="wQ"><i>물은 말</i><span>“${esc(db.text[q0])}” ${ext(qurl(q0), `GenRank ${day(week).slice(6)} 주`)}</span></p>
<p><i>제조사</i><span><a id="maker" href="${esc(fv.wonUrl || fv.url)}" target="_blank" rel="noopener">공식 페이지에서 보기</a></span></p></div>
<div id="acts" class="two"><button type="button" id="keep" class="line">담기 0/3</button><button type="button" id="over" class="line" hidden>겹쳐 보기</button><button type="button" id="measure" class="main">그 사람 시계 재기</button></div>
<ol id="side"></ol></div>
<div id="p3" hidden><div id="none"><button type="button" id="auto3" class="main">가까운 크기 셋 담아 보기</button><button type="button" id="back2" class="sub">내가 고르기</button></div><ol id="pickList"></ol>
<div id="pickOn" hidden><button type="button" id="decide" class="main">정하기</button></div>
<div id="doneOn" hidden><div class="two"><button type="button" id="memo" class="main">쪽지 복사</button><button type="button" id="send" class="line">같이 고르는 사람에게</button></div>
<button type="button" id="ics" class="line">선물할 날 알림 만들기</button><button type="button" id="undo" class="sub">다시 고르기</button></div></div>
<div id="again" class="spec" aria-label="다시 올 때 보는 줄"><button type="button" id="cOwn"><i>그 사람 시계</i><b id="cOwnV">예시 ${own0} mm</b></button><label id="cDay"><i>선물할 날</i><b id="cDayV">날짜 넣기</b><input type="date" id="gday" aria-label="선물할 날"></label><button type="button" id="cNew"><i>이번 주 소식</i><b id="cNewV">비슷한 크기 ${fresh.length}종이 답에 늘었어요</b></button></div>
<ol id="how"><li data-n="0">카드로 화면을 실물 크기로 맞추기</li><li data-n="1">풀어 둔 시계를 올려 크기 재기</li><li data-n="2">AI가 추천한 시계를 그 위에 겹쳐 보기</li><li data-n="3">하나로 정해 가게에 보여 줄 쪽지 받기</li></ol>
</div></div>

<section id="near"><h2 id="nearH">${own0} mm와 가까운 추천 시계</h2>
<p class="lead">줄 길이가 실제 가로 길이, 빨간 선이 지금 시계입니다.</p>
<div id="railBox">${rowsHtml(start, "")}</div><button type="button" id="moreRows" class="plain" hidden>모두 보기</button>
<p class="src">시계 ${M.length}종, 크기 ${flat.length}가지. 이름은 ${ext(curl("products-fashion-watches"), "GenRank 시계")}와 ${ext(curl("products-electronics-wearables"), "웨어러블")} 질문의 답, 치수는 <a href="sources/">제조사 공식 페이지</a>.</p></section>

<section id="fact"><h2>AI는 이름만 말하고<br>크기는 거의 말하지 않아요</h2>
<figure>${rings(byKey.prx)}<figcaption>티쏘 PRX 25, 35, 40 mm를 겹친 윤곽. 이름은 하나, 크기는 셋</figcaption></figure>
<p>4주 동안 AI 답 ${nAll}편 중 <b>${byKey.prx.all}편</b>이 티쏘 PRX를 말했고, 크기까지 적은 답은 <b>${byKey.prx.told}편</b>입니다.</p>
<p>여러 크기로 파는 시계 ${multi.length}종을 다 세어도 이름이 나온 ${pairs}번 중 ${told}번뿐입니다.</p>
<p class="src">답 원문에서 우리가 센 수. ${span}, 질문 ${qs.length}개. ${ext(byKey.prx.url, "GenRank 티쏘 PRX")}, <a href="facts/">센 방법과 전체 표</a></p></section>

<section id="wr"><h2>벗어 둔 시계가 없으면 손목으로</h2>
${kh ? `<p>세로 ${kh.h} mm인 해밀턴 카키 필드 42 mm는 여성 손목너비 가운데값 ${wrist.women.p50} mm에서 ${wrist.women.p50 - kh.h} mm, 남성 ${wrist.men.p50} mm에서 ${wrist.men.p50 - kh.h} mm가 남습니다.</p>` : ""}
<p class="src">${ext(wrist.url, "국가기술표준원 제8차 인체치수조사")} 20~69세, 여성 ${wrist.women.n.toLocaleString()}명, 남성 ${wrist.men.n.toLocaleString()}명. 시계 치수 ${kh ? ext(kh.url, "해밀턴") : ""}</p></section>

<section id="ask12"><details><summary>AI에게 물은 질문 ${qs.length}개</summary><ul class="links">${qs.map(q => `<li><a href="q/${q.slug}/">${esc(db.text[q.slug])}</a></li>`).join("")}</ul></details>
<details><summary>이름으로 찾기, 시계 ${M.length}종</summary><ul class="names">${M.map(m => `<li><a href="w/${m.key}/">${esc(m.name)}</a></li>`).join("")}</ul></details></section>
</main>
${foot("")}
<script type="application/json" id="seed">${JSON.stringify({ ...base, seed: true, start: q0, models: [pub(first)] }).replace(/</g, "\\u003c")}</script>
<script type="module" src="js/app.js?v=${V}"></script>
</body></html>`);

/* 시계마다 */
for (const m of M) {
  const p = `w/${m.key}/`, dims = m.v.map(v => tab(v)).join(", ");
  const near = flat.filter(x => x.m !== m).sort((a, b) => Math.abs(a.v.w - m.v[0].w) - Math.abs(b.v.w - m.v[0].w)).slice(0, 5);
  put(p + "index.html", head({ title: `${m.name} 실물 크기 (${dims}) | 풀어 둔 시계`, desc: `${m.name}를 휴대폰 화면에 실물 크기로 띄워 봅니다. 공식 치수 ${m.v.map(size).join(", ")}. AI 답 ${nAll}편 중 ${m.all}편에 나온 이름.`, path: p, og: "w-" + m.key, up: "../../" }) + `
<body class="page"><header class="top"><a href="../../">풀어 둔 시계</a></header><main>
<h1>${esc(m.name)}<br>실물 크기</h1>
<figure>${rings(m)}<figcaption class="scaleNote">${m.v.length > 1 ? "크기별 윤곽을 겹쳤습니다. " : ""}카드로 맞추기 전에는 어림 크기입니다.</figcaption></figure>
<p class="go"><a class="btn" href="../../?m=${m.key}&amp;s=${encodeURIComponent(m.v[0].s)}">풀어 둔 시계와 겹쳐 보기</a></p>
<h2>공식 치수</h2><div class="tbl stack"><table><thead><tr><th>대표 모델</th><th>가로</th><th>세로</th><th>두께</th><th>무게</th><th>공식 가격</th></tr></thead><tbody>${m.v.map(v => `<tr><th>${ext(v.url, esc(v.rep))}</th><td data-l="가로">${v.w}</td><td data-l="세로">${hcell(v)}</td><td data-l="두께">${v.t ?? "없음"}</td><td data-l="무게">${v.g ? v.g + " g" : "없음"}</td><td data-l="공식 가격">${v.won ? ext(v.wonUrl, v.won.toLocaleString("ko-KR") + "원") : "확인 못 함"}</td></tr>`).join("")}</tbody></table></div>
<p class="src">단위 mm, ${day(checked)} 확인. 링크가 근거인 제조사 페이지입니다. 세로의 ‘러그 끝까지’는 제조사가 러그 투 러그라고 적은 값, ‘케이스’는 러그 포함 여부가 안 적힌 값입니다.</p>
<h2>AI 답에서</h2><p>${span} 답 ${nAll}편 가운데 <b>${m.all}편</b>에 나왔습니다. ${day(week)} 주만 보면 ${nNow}편 중 ${m.cur}편입니다.${m.sizes ? ` 여러 크기 중 어느 것인지 적은 답은 ${m.all}편 중 <b>${m.told}편</b>입니다.` : ""}</p>${m.matchNote ? `<p>${esc(m.matchNote)}</p>` : ""}
<ul class="links">${m.qs.map(s => `<li><a href="../../q/${s}/">${esc(db.text[s])}</a> <span>${R.filter(r => r.q === s && r.n[m.key]).length}편</span></li>`).join("")}</ul>
<p class="src">출처: ${ext(m.url, `GenRank.com ${m.entityIs === "model" ? esc(m.name) : esc(m.brand)}`)}, ${day(week)} 주 측정</p>
<h2>가로 길이가 비슷한 추천 시계</h2>${rowsHtml(near, "../../")}
</main>${foot("../../")}<script type="module" src="../../js/page.js?v=${V}"></script></body></html>`);
}

/* 질문마다 */
for (const q of qs) {
  const rows = R.filter(r => r.q === q.slug), p = `q/${q.slug}/`;
  const list = M.map(m => ({ m, c: rows.filter(r => r.n[m.key]).length })).filter(x => x.c).sort((a, b) => b.c - a.c);
  const fl = list.flatMap(x => x.m.v.map(v => ({ m: x.m, v }))).sort((a, b) => a.v.w - b.v.w), lo = fl[0], hi = fl.at(-1);
  put(p + "index.html", head({ title: `${db.text[q.slug]}: AI가 말한 시계 ${list.length}종의 실제 크기 | 풀어 둔 시계`, desc: `“${db.text[q.slug]}”에 AI가 말한 시계 중 치수를 확인한 ${list.length}종. 가로 ${lo.v.w} mm부터 ${hi.v.w} mm까지 실물 크기로 대 봅니다.`, path: p, og: "q-" + q.slug, up: "../../" }) + `
<body class="page"><header class="top"><a href="../../">풀어 둔 시계</a></header><main>
<h1>“${esc(db.text[q.slug])}”</h1>
<p>이 질문에 나온 시계 가운데 공식 치수를 확인한 것은 ${list.length}종입니다. 가장 좁은 것은 ${esc(lo.m.name)}의 <b>${lo.v.w} mm</b>, 가장 넓은 것은 ${esc(hi.m.name)}의 <b>${hi.v.w} mm</b>입니다.</p>
<p class="lead">줄 길이가 실제 가로 길이입니다. 누르면 풀어 둔 시계에 대 볼 수 있습니다.</p>
${rowsHtml(fl, "../../")}
<h2>답 ${rows.length}편에 나온 횟수</h2><ul class="links">${list.map(x => `<li><a href="../../w/${x.m.key}/">${esc(x.m.name)}</a> <span>${x.c}편</span></li>`).join("")}</ul>
<p class="src">출처: ${ext(qurl(q.slug), "GenRank.com 이 질문의 답 원문")}, ${ext(curl(q.cat), "분야 순위")}. ${span} 4주, AI 6곳.</p>
</main>${foot("../../")}<script type="module" src="../../js/page.js?v=${V}"></script></body></html>`);
}

/* 세어 본 것 */
const women = R.filter(r => r.q === "fashion-watches-best-womens-watches");
put("facts/index.html", head({ title: `AI가 추천한 시계, 크기를 적은 답은 ${pairs}번 중 ${told}번 | 풀어 둔 시계`, desc: `여러 크기로 파는 시계 ${multi.length}종이 AI 답에 나온 ${pairs}번 가운데 어느 크기인지 적은 것은 ${told}번. 4주 답 ${nAll}편을 센 표와 방법.`, path: "facts/", og: "facts", up: "../" }) + `
<body class="page"><header class="top"><a href="../">풀어 둔 시계</a></header><main>
<h1>AI는 이름을 말하고<br>크기는 거의 말하지 않는다</h1>
<p>${span} 4주 동안 GenRank가 질문 ${qs.length}개를 AI 6곳에 물어 모은 답 ${nAll}편을 셌습니다. 두 가지 이상의 크기로 파는 시계 ${multi.length}종이 모두 ${pairs}번 나왔고, 그중 어느 크기인지까지 적힌 것은 <b>${told}번</b>(${Math.round(told / pairs * 100)}%)이었습니다.</p>
<div class="tbl cnts"><table><thead><tr><th>이름</th><th>나온 답</th><th>크기 적은 답</th><th>파는 크기</th></tr></thead><tbody>${multi.map(m => `<tr><th><a href="../w/${m.key}/">${esc(m.name)}</a></th><td>${m.all}</td><td>${m.told}</td><td>${m.sizes.join(", ")}</td></tr>`).join("")}</tbody></table></div>
<p class="src">크기 단위 mm, 공식 페이지에서 확인한 크기만. 네모난 시계는 가로 폭. 출처: ${multi.map(m => ext(m.url, esc(m.name))).join(", ")} (GenRank.com, ${day(week)} 주 측정)</p>
<h2>여자 시계를 물었을 때</h2><p>“${esc(db.text["fashion-watches-best-womens-watches"])}” 답 ${women.length}편에서 까르띠에 탱크는 ${women.filter(r => r.n["tank-must"]).length}편, 론진 돌체비타는 ${women.filter(r => r.n.dolcevita).length}편에 나왔습니다. 돌체비타는 가로 17.7 mm부터 28.2 mm까지 있는데 크기를 적은 답은 ${women.filter(r => r.n.dolcevita?.length).length}편이었습니다.</p>
<p class="src">${ext(qurl("fashion-watches-best-womens-watches"), "GenRank 질문 페이지")}, ${span}</p>
<h2>센 방법</h2><p>이름이 답 한 편에 한 번이라도 나오면 1편으로 셌습니다. 이름과 같은 줄에서 이름 앞 25자, 뒤 160자 안에 그 시계의 크기 숫자(공식 크기와 답에 나온 다른 모델의 크기)가 mm와 함께 있으면 크기를 적은 답입니다. 스마트워치는 이름에 크기가 붙어 팔려서 이 표에서 뺐습니다. 까르띠에는 스몰, 라지 같은 이름도 크기로 쳤습니다. 다른 줄에 크기를 적은 답은 놓칠 수 있습니다.</p>
<p>2026년 12월 27일 측정까지의 4주는 AI(Claude)가 원문과 전부 대조했습니다. 크기를 적었다고 센 51곳과, 같은 줄에 mm 숫자가 있는데 세지 않은 3곳(다른 시계의 크기였습니다)을 모두 읽었습니다. 세는 코드는 ${ext("https://github.com/didrod205/pureodun-sigye/blob/main/scripts/count.mjs", "count.mjs")}입니다.</p>
</main>${foot("../")}<script type="module" src="../js/page.js?v=${V}"></script></body></html>`);

/* 치수 출처 */
put("sources/index.html", head({ title: `시계 ${M.length}종 ${flat.length}가지 크기의 공식 치수 출처와 한계 | 풀어 둔 시계`, desc: `티쏘, 해밀턴, 세이코, 카시오, 론진, 애플, 삼성, 가민 등 ${M.length}종의 가로, 세로, 두께, 무게와 읽은 제조사 페이지 링크.`, path: "sources/", og: "sources", up: "../" }) + `
<body class="page"><header class="top"><a href="../">풀어 둔 시계</a></header><main><h1>치수 출처와 한계</h1>
<p>시계 ${M.length}종, 크기 ${flat.length}가지의 치수를 모두 제조사 공식 페이지에서 읽었습니다. 적혀 있지 않은 칸은 추정하지 않고 비웠습니다.</p>
<h2>세로 길이</h2><p>제조사가 러그 투 러그라고 적은 값은 ${flat.filter(x => x.v.hk === "lug").length}가지입니다. 손목에서 남는 폭은 이 ${flat.filter(x => x.v.hk === "lug").length}가지만 계산합니다. 길이나 크기라고만 적은 ${flat.filter(x => x.v.hk === "case").length}가지는 러그 포함 여부를 몰라 계산하지 않습니다. ${flat.filter(x => !x.v.h).length}가지는 세로 값이 없습니다.</p>
<h2>가격</h2><p>같은 품번을 원화로 파는 제조사 페이지에서 확인한 ${flat.filter(x => x.v.won).length}가지만 적었습니다. ${day(checked)} 값이라 바뀔 수 있습니다.</p>
<h2>화면 크기</h2><p>아이폰은 화면 폭과 배율로 ppi가 한 가지로 정해지는 경우만 애플 공식 사양으로 맞춥니다. 화면 확대 설정을 켰다면 달라질 수 있으니 카드로 맞추세요. 그 밖의 기기는 카드(짧은 변 53.98 mm)로 맞추기 전까지 크기 차이를 말하지 않습니다.</p>
<div class="tbl"><table><thead><tr><th>기종</th><th>화면 폭</th><th>ppi</th></tr></thead><tbody>${Object.entries(IPHONES).map(([k, x]) => `<tr><th>${Object.entries(x.src).map(([n, u]) => ext(u, n)).join(", ")}</th><td>${k.split("x")[0]} pt</td><td>${x.ppi}</td></tr>`).join("")}</tbody></table></div>
<h2>아직 모르는 것</h2><p>실제 시계와 손목을 올려 시험하지는 않았습니다. mm 계산은 시험 코드로 검산했습니다. 시계 테두리는 유리보다 위에 있어 비스듬히 보면 어긋나니, 바로 위에서 한 눈으로 보세요.</p>
<h2>치수 ${flat.length}가지</h2>
<div class="tbl"><table><thead><tr><th>이름, 대표 모델</th><th>가로</th><th>세로</th><th>두께</th><th>g</th></tr></thead><tbody>${flat.map(({ m, v }) => `<tr><th><a href="../w/${m.key}/">${esc(m.name)}</a><br>${ext(v.url, esc(v.rep))}</th><td>${v.w}</td><td>${v.h ? hcell(v) : ""}</td><td>${v.t ?? ""}</td><td>${v.g ?? ""}</td></tr>`).join("")}</tbody></table></div>
<p class="src">단위 mm. ${day(checked)} 확인.</p></main>${foot("../")}<script type="module" src="../js/page.js?v=${V}"></script></body></html>`);

put("data/app.json", JSON.stringify({ ...base, start: q0, models: M.map(pub) }));
const urls = ["", "facts/", "sources/", ...M.map(m => `w/${m.key}/`), ...qs.map(q => `q/${q.slug}/`)];
put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc><lastmod>${week}</lastmod></url>`).join("\n")}\n</urlset>\n`);
put("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
put("404.html", head({ title: "없는 페이지입니다 | 풀어 둔 시계", desc: "주소가 바뀌었거나 없는 시계입니다.", path: "404.html", og: "home", up: "/pureodun-sigye/" }) + `<body class="page"><main><h1>없는 페이지입니다</h1><p class="go"><a class="btn" href="/pureodun-sigye/">실물 크기로 대 보기</a></p></main></body></html>`);
console.log(`시계 ${M.length}종 ${flat.length}크기, 쪽 ${urls.length}개, 답 ${nAll}편, PRX ${byKey.prx.told}/${byKey.prx.all}, 여러 크기 ${told}/${pairs} (${multi.length}종)`);
