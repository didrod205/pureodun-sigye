// 답 원문에서 시계 이름과 크기를 센다. 규칙은 이 파일이 전부다.
// 1) 이름: data/dimensions.json 의 match 가 답 한 편에 한 번이라도 나오면 그 답은 이 시계를 말한 답 1편.
// 2) 크기: 이름이 나온 같은 줄 안에서, 이름 뒤 160자나 앞 25자에 그 시계의 공식 크기 숫자(sizes)가
//    (답에 실제로 나온 다른 크기 alsoSaid 포함) mm 와 함께 있거나 이름 바로 뒤에 붙어 있으면 '크기를 적은 답'.
export function stripLinks(t) {
  return t.replace(/\(https?:[^)\s]*\)/g, "").replace(/https?:\S+/g, "");
}
export function namesIn(text, models) {
  const t = stripLinks(text), out = {};
  for (const m of models) {
    const re = new RegExp(m.match, "gi");
    const hits = [...t.matchAll(re)];
    if (!hits.length) continue;
    const said = new Set();
    if (m.sizes) for (const h of hits) {
      const ls = t.lastIndexOf("\n", h.index) + 1;
      let le = t.indexOf("\n", h.index); if (le < 0) le = t.length;
      const a = Math.max(ls, h.index - 25), b = Math.min(le, h.index + h[0].length + 160);
      const win = t.slice(a, b), after = t.slice(h.index + h[0].length, b);
      for (const s of [...m.sizes, ...(m.alsoSaid || [])]) {
        const n = String(s).replace(".", "\\.");
        if (new RegExp(`(^|[^\\d.])${n}(\\.0+)?\\s?[*~\\\\]*\\s?(mm|㎜|밀리)`, "i").test(win) ||
            new RegExp(`(^|[^\\d.])${n}\\s?[,/~x\u00B7]\\s?(\\d+(\\.\\d+)?\\s?[,/~x\u00B7]\\s?)*\\d+(\\.\\d+)?\\s?(mm|㎜|밀리)`, "i").test(win) ||
            new RegExp(`^\\s?(쿼츠|파워매틱 80|Quartz)?\\s?${n}(?![\\d.])`, "i").test(after)) said.add(String(s));
      }
      if (m.sizeWords && new RegExp(m.sizeWords, "i").test(win)) said.add("이름");
    }
    out[m.key] = [...said];
  }
  return out;
}
