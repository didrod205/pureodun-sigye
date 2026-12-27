// 시계마다, 질문마다 열리는 쪽: 저장해 둔 화면 크기로 그림과 줄을 실제 mm 에 맞춘다.
import { guess } from "./scale.js";
let k = 0; try { k = +localStorage.getItem("pxmm"); } catch {}
const pxmm = k || guess(navigator.userAgent, devicePixelRatio);
document.querySelectorAll(".bar,.mm").forEach(e => e.style.width = e.dataset.w * pxmm + "px");
if (k) document.querySelectorAll(".scaleNote").forEach(e => e.textContent = "카드로 맞춘 이 화면에서 실물 크기입니다.");
