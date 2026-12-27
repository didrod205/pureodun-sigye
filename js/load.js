// 추천 목록 읽기. 느릴 때, 못 읽을 때, 비었을 때를 모두 화면에 알린다.
const SLOW = 2500, LIMIT = 10000;
export async function loadList(url, box, onReady) {
  const say = (msg, retry) => {
    box.hidden = !msg; box.textContent = msg || "";
    if (retry) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = "다시 읽기";
      b.onclick = () => loadList(url, box, onReady);
      box.append(b);
    }
  };
  const stop = new AbortController();
  const slow = setTimeout(() => say("추천 목록을 읽는 중입니다. 연결이 느려 조금 걸립니다."), SLOW);
  const limit = setTimeout(() => stop.abort(), LIMIT);
  try {
    const res = await fetch(url, { signal: stop.signal, cache: "no-cache" });
    if (!res.ok) throw new Error("status " + res.status);
    const data = await res.json();
    if (!data.models || !data.models.length) {
      say("이번 주 답에서 치수를 확인한 시계를 찾지 못했습니다. 지난 측정의 시계 하나로는 대 볼 수 있습니다.", true);
      return;
    }
    say("");
    onReady(data);
  } catch (e) {
    say(e.name === "AbortError"
      ? "10초 동안 추천 목록이 오지 않아 멈췄습니다. 티쏘 PRX 하나로는 그대로 대 볼 수 있습니다."
      : "추천 목록을 읽지 못했습니다. 티쏘 PRX 하나로는 그대로 대 볼 수 있습니다.", true);
  } finally { clearTimeout(slow); clearTimeout(limit); }
}
