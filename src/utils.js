export const DUE_DATE = new Date("2026-09-15");
export const LMP_DATE = new Date("2025-12-09");
export const F = `'Noto Sans KR',-apple-system,sans-serif`;
export const S = `'Noto Serif KR',Georgia,serif`;

export function getInfo(now = new Date()) {
  const diff = now - LMP_DATE;
  const td = Math.floor(diff / 864e5);
  const w = Math.floor(td / 7), d = td % 7;
  const du = Math.ceil((DUE_DATE - now) / 864e5);
  const tot = Math.ceil((DUE_DATE - LMP_DATE) / 864e5);
  return { w, d, du, p: Math.min(((tot - du) / tot) * 100, 100), tri: w < 13 ? 1 : w < 27 ? 2 : 3, td };
}

export const WEEKLY_DATA = {
  4: { s: "양귀비 씨앗", l: "0.1cm", wt: "1g 미만", e: "🌰", d: "세포가 빠르게 분열하며 착상합니다." },
  5: { s: "참깨", l: "0.2cm", wt: "1g 미만", e: "🫘", d: "심장이 형성되기 시작합니다." },
  6: { s: "렌틸콩", l: "0.6cm", wt: "1g", e: "🫘", d: "코, 입, 귀가 형성됩니다." },
  7: { s: "블루베리", l: "1.3cm", wt: "2g", e: "🫐", d: "손발이 형성되고 뇌가 발달합니다." },
  8: { s: "라즈베리", l: "1.6cm", wt: "3g", e: "🍇", d: "손가락 발가락이 생깁니다." },
  9: { s: "체리", l: "2.3cm", wt: "5g", e: "🍒", d: "주요 장기가 형성되었습니다." },
  10: { s: "금귤", l: "3.1cm", wt: "7g", e: "🍊", d: "손톱이 자라기 시작합니다." },
  11: { s: "무화과", l: "4.1cm", wt: "11g", e: "🍈", d: "뼈가 단단해지기 시작합니다." },
  12: { s: "라임", l: "5.4cm", wt: "14g", e: "🍋", d: "신장이 작동해 소변을 만듭니다." },
  13: { s: "레몬", l: "7.4cm", wt: "23g", e: "🍋", d: "지문이 형성됩니다." },
  14: { s: "복숭아", l: "8.7cm", wt: "43g", e: "🍑", d: "표정을 짓기 시작합니다." },
  15: { s: "사과", l: "10.1cm", wt: "70g", e: "🍎", d: "배냇솜털이 자라고 소리를 듣기 시작합니다.",
    detail: {
      baby: "배냇솜털(라누고)이 온몸을 덮기 시작합니다. 눈썹·속눈썹이 자라고, 빛에 반응합니다. 엄마 심장 소리를 들을 수 있어요. 양수를 삼키고 소변으로 배출하는 연습을 합니다.",
      mom: "아랫배가 볼록해집니다. 방광 압박이 줄어 소변이 덜 마렵습니다. 코막힘·코피가 나타날 수 있어요(정상). 원인인대 통증과 피부 가려움증이 시작될 수 있습니다.",
      nut: "15주부터 하루 340kcal 추가 섭취. 칼슘 1일 700mg(우유 2컵+멸치), 철분 24~36mg(16주부터 보충제 권장), 엽산 620㎍. 철분과 칼슘은 2시간 간격으로 섭취하세요.",
      tip: "무향 보습제로 가려움 관리. 카페인 200mg/일 이하. 태교 음악 시작하기 좋은 시기. 밤에 가려움이 심하면 반드시 의료진 상담.",
      src: "NHS, 질병관리청, 한국영양학회, AptaClub, 하이닥"
    }
  },
  16: { s: "아보카도", l: "11.6cm", wt: "100g", e: "🥑", d: "눈이 빛에 반응합니다." },
  17: { s: "순무", l: "13cm", wt: "140g", e: "🥔", d: "지방층이 형성됩니다." },
  18: { s: "고구마", l: "14.2cm", wt: "190g", e: "🍠", d: "태동을 느낄 수 있어요!" },
  19: { s: "망고", l: "15.3cm", wt: "240g", e: "🥭", d: "소리를 들을 수 있습니다." },
  20: { s: "바나나", l: "25.6cm", wt: "300g", e: "🍌", d: "임신 절반! 눈썹이 자랍니다." },
  24: { s: "옥수수", l: "30cm", wt: "600g", e: "🌽", d: "엄마 아빠 목소리를 구별합니다." },
  28: { s: "가지", l: "37.6cm", wt: "1kg", e: "🍆", d: "뇌가 급속 발달합니다." },
  32: { s: "멜론", l: "42.4cm", wt: "1.7kg", e: "🍈", d: "발톱이 자랍니다." },
  36: { s: "상추 한 포기", l: "47.4cm", wt: "2.6kg", e: "🥬", d: "골반으로 내려옵니다." },
  40: { s: "작은 수박", l: "51.2cm", wt: "3.4kg", e: "🍉", d: "출산 예정일! 만복이를 만나요." },
};

export function getWeekData(w) {
  if (WEEKLY_DATA[w]) return WEEKLY_DATA[w];
  const keys = Object.keys(WEEKLY_DATA).map(Number).sort((a, b) => a - b);
  for (let i = keys.length - 1; i >= 0; i--) {
    if (keys[i] <= w) return WEEKLY_DATA[keys[i]];
  }
  return WEEKLY_DATA[15];
}

// Fallback content when AI is not yet loaded
export const FALLBACK_ACT = [
  "양수 속에서 엄지손가락을 빨며 빨기 연습을 하고 있어요 🤱",
  "작은 다리로 발차기 연습 중이에요 🦶",
  "양수를 조금씩 삼키며 맛보기를 하고 있어요 😋",
  "빛이 어디서 오는지 느끼고 있어요 ✨",
  "엄마 심장 소리를 들으며 쉬고 있어요 💓",
  "주먹을 쥐었다 폈다 손 운동 중이에요 ✊",
  "하품을 하며 낮잠 자고 있을지도 😴",
];

export const FALLBACK_QUO = [
  "아이를 기다리는 시간은, 사랑을 연습하는 시간입니다 💕",
  "세상에서 가장 아름다운 기다림 속에 당신이 있습니다 🌷",
  "작은 심장이 뛰는 소리, 우리 가족의 시작입니다 💓",
  "엄마의 사랑은 태어나기 전부터 시작되었습니다 🤱",
  "만복이와 함께하는 오늘, 충분히 아름다워요 🌿",
  "당신은 잘 하고 있어요. 이 순간을 느껴보세요 🌸",
  "사랑하는 사람을 기다리는 마음이 부모의 마음입니다 ☀️",
];

// Upload helper (handles HEIC conversion)
export async function uploadFile(storageRef, file) {
  const { ref, uploadBytesResumable, getDownloadURL } = await import("firebase/storage");
  let target = file;
  if (file.name.toLowerCase().endsWith(".heic")) {
    const heic2any = (await import("heic2any")).default;
    const blob = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.7 });
    target = new File([blob], file.name.replace(/\.heic/i, ".jpg"), { type: "image/jpeg" });
  }
  const sRef = ref(storageRef, `${Date.now()}_${target.name}`);
  const snap = await uploadBytesResumable(sRef, target);
  return getDownloadURL(snap.ref);
}
