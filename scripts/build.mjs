// data/*.json 으로 모든 쪽을 미리 만든다. 실행: node scripts/build.mjs
import fs from "fs";
import { watch } from "../js/draw.js";
const SITE = "https://didrod205.github.io/pureodun-sigye/", GR = "https://www.genrank.com/ko-kr/";
const V = "4"; // 정적 파일 캐시 번호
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
const foot = up => `<footer><p class="src">출처: ${ext("https://www.genrank.com/ko-kr", "GenRank.com")}. ${day(week)} 주 측정, 방법론 7.3. 치수는 제조사 공식 쪽, ${day(checked)} 확인.</p>
<p>시계 그림은 모양을 단순화했고 크기만 공식 치수입니다. 답에 자주 나온다고 더 좋은 시계라는 뜻은 아닙니다.</p>
<p>기획, 자료 조사, 코드, 글을 AI(Claude)가 만들었습니다. 실제 시계와 손목을 올려 시험하지는 않았고, mm 계산은 시험 코드로 검산했습니다.</p>
<nav aria-label="다른 쪽"><a href="${up}">실물 크기로 대 보기</a><a href="${up}facts/">세어 본 것</a><a href="${up}sources/">치수 출처</a><a href="https://github.com/didrod205/pureodun-sigye" target="_blank" rel="noopener">코드</a></nav></footer>`;
const rings = (m, k = 6.04) => { // 같은 이름의 여러 크기를 한 점에 겹친 그림
  const W = Math.max(...m.v.map(v => v.w)) + 4, H = Math.max(...m.v.map(v => v.h || v.w)) + 4;
  const S = [...m.v].sort((a, b) => b.w - a.w);
  return `<svg class="rings mm" data-w="${W}" viewBox="${-W / 2} ${-H / 2} ${W} ${H}" style="width:${(W * k).toFixed(0)}px" role="img" aria-label="${esc(m.name)} ${m.v.map(v => size(v)).join(", ")} 겹친 윤곽">${S.map((v, i) => {
    const h = v.h && m.shape !== "round" ? v.h : v.w, rx = m.shape === "round" ? v.w / 2 : m.shape === "tonneau" ? v.w * .34 : v.w * .12;
    return `<rect class="ring" x="${-v.w / 2}" y="${-h / 2}" width="${v.w}" height="${h}" rx="${rx}"/><text x="${((i - (S.length - 1) / 2) * 8).toFixed(1)}" y="${((m.shape === "round" ? -Math.sqrt((v.w / 2) ** 2 - ((i - (S.length - 1) / 2) * 8) ** 2) : -h / 2) + .8).toFixed(2)}" text-anchor="middle">${esc(v.s)}</text>`; }).join("")}</svg>`;
};
const rowsHtml = (list, up) => `<ol class="rail">${list.map(({ m, v }) => `<li data-id="${m.key}.${esc(v.s)}"><a href="${up}?m=${m.key}&amp;s=${encodeURIComponent(v.s)}"><span class="nm">${esc(m.name)}${m.v.length > 1 ? ` <i>${esc(tab(v))}</i>` : ""}</span><span class="mmv">${v.w} mm</span><span class="bar" data-w="${v.w}" style="width:${(v.w * 6.04).toFixed(1)}px"></span></a></li>`).join("")}</ol>`;

/* 첫 화면 */
const first = byKey.prx || M[0], fv = first.v.find(v => v.s === "40") || first.v[0];
const start = [...flat].sort((a, b) => Math.abs(a.v.w - 38) - Math.abs(b.v.w - 38)).slice(0, 8).sort((a, b) => a.v.w - b.v.w);
const kh = byKey["khaki-field"]?.v.find(v => v.s === "42");
put("index.html", head({ title: "풀어 둔 시계: 선물할 시계, 실물 크기로 대 보기", desc: "그 사람이 풀어 둔 시계를 휴대폰 화면에 올리면, AI가 추천한 시계가 그 둘레에 실물 크기로 그려집니다. 줄자도 앱 설치도 없이 더 큰지 작은지 눈으로 봅니다.", path: "", og: "home", up: "", ld: { "@context": "https://schema.org", "@type": "WebApplication", name: "풀어 둔 시계", url: SITE, applicationCategory: "ShoppingApplication", operatingSystem: "Web", inLanguage: "ko", offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" } } }) + `
<body class="home">
<main>
<section id="tray" aria-label="실물 크기로 대 보기">
<header><p class="logo">풀어 둔 시계</p><button type="button" id="calOpen"><span id="calState">추정 크기</span>, 카드로 맞추기</button></header>
<h1 id="ask">그 사람이 풀어 둔 시계를<br>빨간 원에 올려 보세요</h1>
<p id="note" class="note">검은 선이 AI가 추천한 시계의 실물 크기입니다.</p>
<div id="stage"><svg id="scene" viewBox="-32 -30 64 60" role="img" aria-label="${esc(first.name)} ${esc(tab(fv))} 실물 크기 윤곽"><g id="rec">${watch(fv, first.shape)}</g><circle class="own" r="19"/></svg></div>
</section>
<section id="desk" aria-label="시계 고르기">
<div class="modes" role="group" aria-label="대 보는 방법"><button type="button" data-mode="watch" aria-pressed="true">시계를 올리기</button><button type="button" data-mode="wrist" aria-pressed="false">손목에 대기</button></div>
<div class="dialrow"><label for="own" id="ownLab">빨간 원을 시계 둘레에 맞추세요</label><output id="ownOut" for="own">38 mm</output><button type="button" id="less" aria-label="0.5 mm 줄이기">−</button><input type="range" id="own" min="18" max="52" step="0.5" value="38"><button type="button" id="more" aria-label="0.5 mm 키우기">+</button></div>
<p id="say" class="say" aria-live="polite">지금 시계보다 가로가 <b>2 mm 큽니다</b></p>
<div class="who"><button type="button" id="prevW" aria-label="앞 시계">←</button><div><p id="wName">${esc(first.name)}</p><p id="wDim">${esc(fv.rep)}<br>가로 ${fv.w}, 세로 ${fv.h}, 두께 ${fv.t} mm, ${fv.g} g</p></div><button type="button" id="nextW" aria-label="다음 시계">→</button></div>
<div id="sizes" class="sizes" role="group" aria-label="같은 이름의 다른 크기">${first.v.map(v => `<button type="button" data-s="${v.s}" aria-pressed="${v === fv}">${esc(tab(v))}</button>`).join("")}</div>
<div class="acts"><button type="button" id="keep" class="main">후보에 담기</button><button type="button" id="send">실물 크기로 보내기</button></div>
<p class="cnt" id="wCnt">${day(week)} 주, AI 답 ${nNow}편 가운데 ${first.cur}편에 나온 이름 ${ext(first.url, "GenRank에서 보기")}</p>
<p id="toast" role="status" hidden></p>
<p id="loadMsg" role="alert" hidden></p>
</section>

<section id="picked" hidden><h2>담은 후보</h2><ol id="pickList"></ol>
<div class="acts"><button type="button" id="memo" class="main">가게에 보여 줄 쪽지 복사</button><button type="button" id="sendAll">같이 고르는 사람에게 보내기</button></div>
<div class="dday"><label for="gday">선물할 날</label><input type="date" id="gday"><button type="button" id="ics">2주 전 알림 만들기</button></div></section>

<section id="near"><h2 id="nearH">지름 38 mm와 가까운 추천 시계</h2>
<p class="lead">검은 줄 길이가 시계의 실제 가로 길이입니다. 빨간 선이 지금 시계입니다. 누르면 위에 올라갑니다.</p>
<div class="pickq"><label for="qsel">AI에게 물은 질문</label><select id="qsel"><option value="">질문 ${qs.length}개 전부</option>${qs.map(q => `<option value="${q.slug}">${esc(db.text[q.slug])}</option>`).join("")}</select></div>
<div id="railBox">${rowsHtml(start, "")}</div><button type="button" id="moreRows" class="plain">추천 시계 ${flat.length}개 모두 보기</button>
<p class="src">이름: ${ext(curl("products-fashion-watches"), "GenRank 시계")}, ${ext(curl("products-electronics-wearables"), "웨어러블")} 질문의 답, ${day(week)} 주 측정까지 4주. 치수: <a href="sources/">제조사 공식 쪽</a></p></section>

<section id="fact"><h2>이름은 하나, 크기는 셋</h2>
<figure>${rings(byKey.prx)}<figcaption>티쏘 PRX 25, 35, 40 mm를 실물 크기로 겹친 윤곽</figcaption></figure>
<p>AI 답 ${nAll}편 가운데 <b>${byKey.prx.all}편</b>에 티쏘 PRX가 나왔습니다. 세 가지 크기 중 어느 것인지까지 적은 답은 <b>${byKey.prx.told}편</b>이었습니다.</p>
<p>두 가지 이상의 크기로 파는 시계 ${multi.length}종을 다 세어도 이름이 나온 ${pairs}번 중 크기를 적은 것은 ${told}번입니다. 추천받은 이름만 들고 주문하면 크기는 직접 골라야 합니다.</p>
<p class="src">${span} 4주, 질문 ${qs.length}개. ${ext(byKey.prx.url, "GenRank 티쏘 PRX")} <a href="facts/">센 방법과 전체 표</a></p></section>

<section id="wr"><h2>벗어 둔 시계가 없으면 손목에</h2>
<p>‘손목에 대기’를 누르고 휴대폰을 손목과 나란히 올리면 시계가 옆으로 눕고 손목 너비 선이 뜹니다. 처음 선은 한국 여성 20~69세 손목너비의 가운데값 ${wrist.women.p50} mm이고, 끌어서 바꿀 수 있습니다.</p>
${kh ? `<p>세로 ${kh.h} mm인 해밀턴 카키 필드 42 mm를 그 손목에 놓으면 ${wrist.women.p50 - kh.h} mm가 남습니다. 남성 가운데값 ${wrist.men.p50} mm에서는 ${wrist.men.p50 - kh.h} mm가 남습니다.</p>` : ""}
<p class="src">${ext(wrist.url, "국가기술표준원 제8차 인체치수조사")} 손목너비, 여성 ${wrist.women.n.toLocaleString()}명, 남성 ${wrist.men.n.toLocaleString()}명. 시계 치수 ${kh ? ext(kh.url, "해밀턴") : ""}</p></section>

<section id="ask12"><h2>AI에게 물은 질문 ${qs.length}개</h2><ul class="links">${qs.map(q => `<li><a href="q/${q.slug}/">${esc(db.text[q.slug])}</a></li>`).join("")}</ul>
<h2>이름으로 찾기</h2><ul class="names">${M.map(m => `<li><a href="w/${m.key}/">${esc(m.name)}</a></li>`).join("")}</ul></section>
</main>
${foot("")}
<dialog id="cal" aria-labelledby="calT"><h2 id="calT">카드로 화면 크기 맞추기</h2><p>신용카드나 교통카드를 세워서 왼쪽 선에 붙이고, 오른쪽 선이 카드 끝에 닿게 미세요.</p>
<div id="card"><span>카드 짧은 변<br>53.98 mm</span></div><input type="range" id="calR" min="180" max="420" step="0.5" aria-label="카드 너비"><div class="acts"><button type="button" id="calOk" class="main">맞췄습니다</button><button type="button" id="calNo">나중에</button></div></dialog>
<script type="module" src="js/app.js?v=${V}"></script>
</body></html>`);

/* 시계마다 */
for (const m of M) {
  const p = `w/${m.key}/`, dims = m.v.map(v => tab(v)).join(", ");
  const near = flat.filter(x => x.m !== m).sort((a, b) => Math.abs(a.v.w - m.v[0].w) - Math.abs(b.v.w - m.v[0].w)).slice(0, 5);
  put(p + "index.html", head({ title: `${m.name} 실물 크기 (${dims}) | 풀어 둔 시계`, desc: `${m.name}를 휴대폰 화면에 실물 크기로 띄워 봅니다. 공식 치수 ${m.v.map(size).join(", ")}. AI 답 ${nAll}편 중 ${m.all}편에 나온 이름.`, path: p, og: "w-" + m.key, up: "../../" }) + `
<body class="page"><header class="top"><a href="../../">풀어 둔 시계</a></header><main>
<h1>${esc(m.name)}<br>실물 크기</h1>
<figure>${rings(m)}<figcaption class="scaleNote">${m.v.length > 1 ? "크기별 윤곽을 겹쳤습니다. " : ""}카드로 맞추기 전에는 추정 크기입니다.</figcaption></figure>
<p class="go"><a class="btn" href="../../?m=${m.key}&amp;s=${encodeURIComponent(m.v[0].s)}">풀어 둔 시계에 대 보기</a></p>
<h2>공식 치수</h2><div class="tbl"><table><thead><tr><th>대표 모델</th><th>가로</th><th>세로</th><th>두께</th><th>무게</th></tr></thead><tbody>${m.v.map(v => `<tr><th>${ext(v.url, esc(v.rep))}</th><td>${v.w}</td><td>${v.h ?? "표기 없음"}</td><td>${v.t ?? "표기 없음"}</td><td>${v.g ? v.g + " g" : "표기 없음"}</td></tr>`).join("")}</tbody></table></div>
<p class="src">단위 mm. 링크는 치수를 읽은 제조사 쪽, ${day(checked)} 확인. ‘표기 없음’은 그 쪽에서 확인하지 못한 값이라 추정하지 않고 비웠습니다.</p>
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
<div class="tbl"><table><thead><tr><th>이름</th><th>나온 답</th><th>크기 적은 답</th><th>파는 크기</th></tr></thead><tbody>${multi.map(m => `<tr><th><a href="../w/${m.key}/">${esc(m.name)}</a></th><td>${m.all}</td><td>${m.told}</td><td>${m.sizes.join(", ")}</td></tr>`).join("")}</tbody></table></div>
<p class="src">크기 단위 mm, 공식 쪽에서 확인한 크기만. 네모난 시계는 가로 폭. 출처: ${multi.map(m => ext(m.url, esc(m.name))).join(", ")} (GenRank.com, ${day(week)} 주 측정)</p>
<h2>여자 시계를 물었을 때</h2><p>“${esc(db.text["fashion-watches-best-womens-watches"])}” 답 ${women.length}편에서 까르띠에 탱크는 ${women.filter(r => r.n["tank-must"]).length}편, 론진 돌체비타는 ${women.filter(r => r.n.dolcevita).length}편에 나왔습니다. 돌체비타는 가로 17.7 mm부터 28.2 mm까지 있는데 크기를 적은 답은 ${women.filter(r => r.n.dolcevita?.length).length}편이었습니다.</p>
<p class="src">${ext(qurl("fashion-watches-best-womens-watches"), "GenRank 질문 쪽")}, ${span}</p>
<h2>센 방법</h2><p>이름이 답 한 편에 한 번이라도 나오면 1편으로 셌습니다. 이름과 같은 줄에서 이름 앞 25자, 뒤 160자 안에 그 시계의 크기 숫자(공식 크기와 답에 나온 다른 모델의 크기)가 mm와 함께 있으면 크기를 적은 답입니다. 스마트워치는 이름에 크기가 붙어 팔려서 이 표에서 뺐습니다. 까르띠에는 스몰, 라지 같은 이름도 크기로 쳤습니다. 다른 줄에 크기를 적은 답은 놓칠 수 있습니다.</p>
<p>2026년 12월 27일 측정까지의 4주는 AI(Claude)가 원문과 전부 대조했습니다. 크기를 적었다고 센 51곳과, 같은 줄에 mm 숫자가 있는데 세지 않은 3곳(다른 시계의 크기였습니다)을 모두 읽었습니다. 세는 코드는 ${ext("https://github.com/didrod205/pureodun-sigye/blob/main/scripts/count.mjs", "count.mjs")}입니다.</p>
</main>${foot("../")}<script type="module" src="../js/page.js?v=${V}"></script></body></html>`);

/* 치수 출처 */
put("sources/index.html", head({ title: `시계 ${M.length}종 ${flat.length}가지 크기의 공식 치수 출처 | 풀어 둔 시계`, desc: `티쏘, 해밀턴, 세이코, 카시오, 론진, 애플, 삼성, 가민 등 ${M.length}종의 가로, 세로, 두께, 무게와 읽은 제조사 쪽 링크.`, path: "sources/", og: "sources", up: "../" }) + `
<body class="page"><header class="top"><a href="../">풀어 둔 시계</a></header><main><h1>공식 치수 ${flat.length}줄</h1>
<p>모두 제조사 공식 쪽에서 읽었습니다. 세로는 제조사가 적은 러그 끝에서 끝까지 또는 케이스 길이입니다. 적혀 있지 않으면 비웠고, 그런 시계는 러그를 그리지 않습니다.</p>
<div class="tbl"><table><thead><tr><th>이름, 대표 모델</th><th>가로</th><th>세로</th><th>두께</th><th>g</th></tr></thead><tbody>${flat.map(({ m, v }) => `<tr><th><a href="../w/${m.key}/">${esc(m.name)}</a><br>${ext(v.url, esc(v.rep))}</th><td>${v.w}</td><td>${v.h ?? ""}</td><td>${v.t ?? ""}</td><td>${v.g ?? ""}</td></tr>`).join("")}</tbody></table></div>
<p class="src">단위 mm. ${day(checked)} 확인.</p></main>${foot("../")}<script type="module" src="../js/page.js?v=${V}"></script></body></html>`);

put("data/app.json", JSON.stringify({ week, prev, weekKo: day(week), answers: nNow, all: nAll, wrist: { women: wrist.women.p50, men: wrist.men.p50 },
  models: M.map(({ key, name, shape, url, v, all, cur, prev, qs }) => ({ key, name, shape, url, v, all, cur, prev, qs })) }));
const urls = ["", "facts/", "sources/", ...M.map(m => `w/${m.key}/`), ...qs.map(q => `q/${q.slug}/`)];
put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc><lastmod>${week}</lastmod></url>`).join("\n")}\n</urlset>\n`);
put("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
put("404.html", head({ title: "없는 쪽입니다 | 풀어 둔 시계", desc: "주소가 바뀌었거나 없는 시계입니다.", path: "404.html", og: "home", up: "/pureodun-sigye/" }) + `<body class="page"><main><h1>없는 쪽입니다</h1><p class="go"><a class="btn" href="/pureodun-sigye/">실물 크기로 대 보기</a></p></main></body></html>`);
console.log(`시계 ${M.length}종 ${flat.length}크기, 쪽 ${urls.length}개, 답 ${nAll}편, PRX ${byKey.prx.told}/${byKey.prx.all}, 여러 크기 ${told}/${pairs} (${multi.length}종)`);
