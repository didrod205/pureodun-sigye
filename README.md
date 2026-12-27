# 풀어 둔 시계

https://didrod205.github.io/pureodun-sigye/

선물할 시계를 고르는 밤, 그 사람이 씻으러 가며 풀어 둔 시계를 휴대폰 화면에 올려놓으면 AI가 추천한 시계가 그 둘레에 실물 크기로 그려지는 웹입니다. 검은 선이 밖으로 보이면 추천 시계가 더 크고, 가려서 안 보이면 더 작거나 같습니다.

![흐름](docs/flow.png)

## 왜

AI에게 시계를 물으면 이름은 알려 주는데 크기는 거의 알려 주지 않습니다. 2026년 12월 6일 주부터 27일 주까지 GenRank.com의 답 288편을 세어 보니, 두 가지 이상의 크기로 파는 시계 10종이 309번 나왔고 그중 크기까지 적은 것은 51번이었습니다. 티쏘 PRX는 25, 35, 40 mm가 있는데 52편 중 12편만 크기를 적었습니다.

## 하는 일

1. 시계를 올리기: 빨간 원을 지금 시계에 맞추면 지름이 재어지고, 추천 시계와의 차이가 mm로 나옵니다. 화면의 시계 자리는 터치를 받지 않아 시계가 닿아도 눌리지 않고, 올려 둔 동안 화면이 꺼지지 않습니다(지원하는 브라우저).
2. 손목에 대기: 풀어 둔 시계가 없으면 손목 옆에 대고 너비 선을 맞춥니다.
3. 화면 크기 맞추기: 카드 짧은 변 53.98 mm(ISO/IEC 7810 ID-1)로 맞춥니다. 맞추기 전에는 '추정 크기'라고 적습니다.
4. 이어서: 후보에 담기, 매장에 보여 줄 쪽지 복사, 같이 고르는 사람 화면에 같은 크기로 보내기, 선물할 날 2주 전 알림 파일.
5. 다시 열면 지난번에 맞춘 크기 그대로이고, 새 측정에서 더 자주 나온 시계 중 비슷한 크기가 몇 종인지 알려 줍니다. 잰 값은 그 휴대폰에만 저장합니다.

## 쓴 GenRank.com API

| 경로 | 쓰는 곳 |
| --- | --- |
| `GET /categories/{key}/questions` | 시계, 웨어러블 분야에서 질문 12개를 고를 때(처음 한 번) |
| `GET /questions/{slug}/results` | 매주 AI 6곳의 답 원문. 이름과 크기를 세어 `data/answers.json`에 횟수만 저장 |

답 원문은 저장소에 넣지 않습니다. 화면의 이름, 질문 옆에는 GenRank.com의 해당 쪽 링크와 측정 주를 적습니다.

## 파일

- `js/load.js` 목록이 느리거나, 안 오거나, 비었을 때 화면에 알리는 코드
- `js/scale.js` px과 mm 계산, `js/draw.js` 시계 그림, `js/app.js` 화면 동작
- `scripts/refresh.mjs` 새 주 읽기, `scripts/count.mjs` 이름과 크기 세기, `scripts/build.mjs` 정적 쪽 만들기, `scripts/test-scale.mjs` 검산
- `data/dimensions.json` 제조사 공식 치수와 읽은 쪽 주소, `data/wrist.json` 손목너비

## 실행

```
node scripts/build.mjs          # data/ 로 모든 쪽 만들기 (키 필요 없음)
node scripts/test-scale.mjs     # mm 계산 검산
python3 -m http.server 8000     # http://localhost:8000
GENRANK_API_KEY=... node scripts/refresh.mjs   # 새 측정 주 읽기
```

Node 22, 설치할 패키지 없음. GitHub Actions가 매주 월, 화요일에 새 주를 확인해 다시 배포합니다. 키는 Actions secret에만 있습니다.

## 자료

- 추천: [GenRank.com](https://www.genrank.com/ko-kr) (출처 표시, 방법론 7.3)
- 치수: 제조사 공식 쪽. 시계마다 주소를 `data/dimensions.json`과 [치수 출처](https://didrod205.github.io/pureodun-sigye/sources/)에 적었습니다. 2026년 12월 27일 확인. 공식 쪽에서 확인하지 못한 칸은 비웠습니다.
- 손목너비: 국가기술표준원 제8차 한국인 인체치수조사, No 256, 여성 2,512명과 남성 1,976명(20~69세)

실물 크기로 시계를 보여 주는 웹은 이미 있습니다(casablancan.com, vaerwatches.com, clockutils.com 등). 이 작품은 실제 시계를 화면에 올려 기준으로 삼는 것, AI 답에 나온 이름과 잇는 것이 다릅니다.

## AI 사용

기획, 자료 조사, 코드, 글을 모두 AI 에이전트(Claude)가 만들었습니다. 실제 시계나 손목을 화면에 올려 시험하지는 않았습니다. mm 계산은 시험 코드와 브라우저에서 잰 값으로 확인했습니다. 시계 그림은 단순화한 우리 그림이고 상표나 제품 사진을 쓰지 않았습니다.
