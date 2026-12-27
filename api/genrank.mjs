// GenRank.com API v2 를 부르는 곳은 이 파일 하나다. 키는 환경변수 GENRANK_API_KEY 로만 받는다.
// GitHub Actions 가 매주 scripts/refresh.mjs 로 불러 data/answers.json 에 저장하고,
// scripts/build.mjs 가 그 저장본으로 화면과 쪽을 만든다. 브라우저는 API 를 직접 부르지 않는다.
const KEY = process.env.GENRANK_API_KEY;
export const wait = ms => new Promise(r => setTimeout(r, ms));

async function get(url) {
  if (!KEY) throw new Error("GENRANK_API_KEY 가 없습니다.");
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers: { Authorization: "Bearer " + KEY } });
    if (res.ok) return res.json();
    if (res.status !== 429 && res.status !== 503) throw new Error(`${url} ${res.status}`);
    await wait(((+res.headers.get("retry-after") || 30) + 1) * 1000); // 한도에 걸리면 알려 준 만큼 쉰다
  }
  throw new Error(url + " 네 번 실패");
}

// 분야의 질문 목록. 쓰는 질문 12개가 아직 측정되는지 볼 때 쓴다.
export const questionsOf = key =>
  get(`https://www.genrank.com/api/v2/categories/${key}/questions?language=ko`);

// 질문 하나에 AI 6곳이 한 답의 원문. 시계 이름과 크기를 여기서 센다.
export const answersTo = slug =>
  get(`https://www.genrank.com/api/v2/questions/${slug}/results?language=ko`);
