// 애플 공식 사양의 해상도와 ppi 로 '화면 폭 pt'와 1 mm 의 px 을 정한다.
// 열쇠는 screen 의 짧은 변 x 긴 변 @ 배율. 같은 열쇠를 쓰는 기종의 ppi 가 모두 같을 때만 넣었다.
// 375x812@3 은 뺐다: iPhone X, XS, 11 Pro(458)와 12 mini, 13 mini(476)가 같은 값을 알려 준다.
// 375x667@2, 414x736@3 은 뺐다: 더 큰 화면에서 '화면 확대'를 켠 기종과 가려내지 못한다.
const S = "https://support.apple.com/en-us/";
export const IPHONES = {
  "390x844@3": { ppi: 460, px: [1170, 2532], src: { "iPhone 12": S + 111876, "iPhone 12 Pro": S + 111875, "iPhone 13": S + 111872, "iPhone 13 Pro": S + 111871, "iPhone 14": S + 111850, "iPhone 16e": S + 122208, "iPhone 17e": S + 126470 } },
  "393x852@3": { ppi: 460, px: [1179, 2556], src: { "iPhone 14 Pro": S + 111849, "iPhone 15": S + 111831, "iPhone 15 Pro": S + 111829, "iPhone 16": S + 121029 } },
  "402x874@3": { ppi: 460, px: [1206, 2622], src: { "iPhone 16 Pro": S + 121031, "iPhone 17": S + 125089, "iPhone 17 Pro": S + 125090, "iPhone 18 Pro": S + 148590 } },
  "420x912@3": { ppi: 460, px: [1260, 2736], src: { "iPhone Air": S + 125092 } },
  "428x926@3": { ppi: 458, px: [1284, 2778], src: { "iPhone 12 Pro Max": S + 111874, "iPhone 13 Pro Max": S + 111870, "iPhone 14 Plus": S + 111854 } },
  "430x932@3": { ppi: 460, px: [1290, 2796], src: { "iPhone 14 Pro Max": S + 111846, "iPhone 15 Plus": S + 111830, "iPhone 15 Pro Max": S + 111828, "iPhone 16 Plus": S + 121030 } },
  "440x956@3": { ppi: 460, px: [1320, 2868], src: { "iPhone 16 Pro Max": S + 121032, "iPhone 17 Pro Max": S + 125091, "iPhone 18 Pro Max": S + 148591 } },
  "414x896@2": { ppi: 326, px: [828, 1792], src: { "iPhone XR": S + 111868, "iPhone 11": S + 111865 } },
  "414x896@3": { ppi: 458, px: [1242, 2688], src: { "iPhone XS Max": S + 111880, "iPhone 11 Pro Max": S + 111878 } }
};
