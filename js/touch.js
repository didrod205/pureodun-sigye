// 시계를 화면에 올려 둔 동안의 터치 처리.
// 1) 그림 자리는 터치를 모두 버린다: 금속이 닿아도 눌리거나 밀리거나 확대되지 않는다.
// 2) 금속이 첫 손가락으로 읽히면 진짜 손가락은 둘째가 되어 단추가 안 먹는다. 그래서 둘째 손가락도 받는다.
export function lockStage(stage, locked) {
  for (const t of ["touchstart", "touchmove"]) stage.addEventListener(t, e => { if (locked()) e.preventDefault(); }, { passive: false });
  for (const t of ["gesturestart", "gesturechange"]) document.addEventListener(t, e => { if (locked()) e.preventDefault(); }, { passive: false });
}
export function secondFinger(area) {
  const down = new Map(); let made = null, at = 0;
  area.addEventListener("pointerdown", e => {
    if (e.isPrimary) return;
    const r = e.target.closest("input[type=range]"), b = e.target.closest("button,a");
    if (r) { down.set(e.pointerId, r); slide(r, e.clientX); } else if (b) down.set(e.pointerId, b);
  });
  addEventListener("pointermove", e => { const x = down.get(e.pointerId); if (x?.type === "range") slide(x, e.clientX); });
  addEventListener("pointerup", e => { const x = down.get(e.pointerId); down.delete(e.pointerId); if (x && x.type !== "range" && x.contains(document.elementFromPoint(e.clientX, e.clientY))) { x.click(); made = x; at = performance.now(); } });
  addEventListener("pointercancel", e => down.delete(e.pointerId));
  area.addEventListener("click", e => { if (e.isTrusted && made?.contains(e.target) && performance.now() - at < 400) { e.preventDefault(); e.stopPropagation(); } }, true); // 두 번 눌림 막기
}
const THUMB = 28;
function slide(r, x) {
  const b = r.getBoundingClientRect(), t = Math.min(1, Math.max(0, (x - b.left - THUMB / 2) / (b.width - THUMB)));
  r.value = +r.min + t * (r.max - r.min); r.dispatchEvent(new Event("input", { bubbles: true }));
}
