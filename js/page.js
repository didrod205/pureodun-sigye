// 시계마다, 질문마다 열리는 페이지: 저장해 둔 화면 크기로 그림과 줄을 실제 mm 에 맞춘다.
import { scaleOf } from "./scale.js";
let k = 0; try { k = +localStorage.getItem("pxmm"); } catch {}
const s = scaleOf(k, navigator.userAgent, screen.width, screen.height, devicePixelRatio, innerWidth);
document.querySelectorAll(".bar,.mm").forEach(e => e.style.width = e.dataset.w * s.k + "px");
if (s.sure) document.querySelectorAll(".scaleNote").forEach(e => e.textContent = s.by === "card" ? "카드로 맞춘 이 화면에서 실물 크기입니다." : "이 아이폰의 공식 화면 사양으로 맞춘 실물 크기입니다. 화면 확대 설정을 켰다면 카드로 맞추세요.");
