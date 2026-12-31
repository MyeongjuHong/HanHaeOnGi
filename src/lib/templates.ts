import type { TemplateId } from "./cards/schema";

/**
 * 카드 디자인 템플릿.
 * 화면(CardExperience)과 공유 썸네일(opengraph-image) 모두 이 값을 쓴다.
 * (썸네일 렌더러는 CSS 변수를 못 쓰므로 색은 hex 로 둔다)
 */
export type Template = {
  id: TemplateId;
  name: string;
  defaultTitle: string;
  /** 공유 미리보기 설명 문구 */
  tagline: string;
  page: {
    /** 스크롤 바운스 등에서 보이는 단색 배경 */
    solid: string;
    background: string;
    /** 페이지 위 글자색 (힌트, 버튼 등) */
    ink: string;
    inkMuted: string;
    effect: "snow" | "sparkle" | "sheep" | "petals";
  };
  envelope: {
    body: string;
    flap: string;
    inner: string;
    seal: string;
    sealInk: string;
    sealMark: string;
    ink: string;
  };
  card: {
    paper: string;
    ink: string;
    inkMuted: string;
    accent: string;
    /** 본문 글꼴 */
    font: "serif" | "hand";
  };
  og: {
    background: string;
    ink: string;
    accent: string;
  };
};

export const TEMPLATES: Record<TemplateId, Template> = {
  "snowy-night": {
    id: "snowy-night",
    name: "눈 내리는 밤",
    defaultTitle: "올 한 해도 고마웠어",
    tagline: "고요한 겨울밤, 마음을 담은 카드",
    page: {
      solid: "#060a18",
      background:
        "radial-gradient(120% 80% at 50% 0%, #1d2b55 0%, #0e1733 45%, #060a18 100%)",
      ink: "#f3ecdd",
      inkMuted: "rgba(243,236,221,0.6)",
      effect: "snow",
    },
    envelope: {
      body: "#efe6d3",
      flap: "#e4d8bf",
      inner: "#7d1f2b",
      seal: "#8e1c2a",
      sealInk: "#f5d9a8",
      sealMark: "✦",
      ink: "#3b2f25",
    },
    card: {
      paper: "#fbf7ee",
      ink: "#2b2620",
      inkMuted: "#8a7d6c",
      accent: "#b08436",
      font: "serif",
    },
    og: { background: "#0e1733", ink: "#f3ecdd", accent: "#d6ad62" },
  },
  "classic-xmas": {
    id: "classic-xmas",
    name: "크리스마스 클래식",
    defaultTitle: "Merry Christmas",
    tagline: "빨강과 초록, 반짝이는 크리스마스",
    page: {
      solid: "#0a241b",
      background:
        "radial-gradient(100% 70% at 50% 10%, #1f5a43 0%, #12392b 55%, #0a241b 100%)",
      ink: "#fbf3e4",
      inkMuted: "rgba(251,243,228,0.62)",
      effect: "sparkle",
    },
    envelope: {
      body: "#b3262e",
      flap: "#9c1f27",
      inner: "#f4e7cc",
      seal: "#d9a744",
      sealInk: "#6b1016",
      sealMark: "❄",
      ink: "#fbefd9",
    },
    card: {
      paper: "#fffaf0",
      ink: "#2a1f1a",
      inkMuted: "#8b7a68",
      accent: "#b3262e",
      font: "serif",
    },
    og: { background: "#12392b", ink: "#fbf3e4", accent: "#e0b04f" },
  },
  // 정미년 = 붉은 양의 해. 청자색 들판과 양 떼, 색동. (흰 바탕에 붉은 원은 일장기처럼 보이므로 쓰지 않는다)
  "new-year": {
    id: "new-year",
    name: "정미년 연하장",
    defaultTitle: "새해 복 많이 받으세요",
    tagline: "2027 정미년 붉은 양의 해, 새해 인사를 전해요",
    page: {
      solid: "#b3cabd",
      background:
        "radial-gradient(110% 80% at 50% 0%, #f0f5ec 0%, #d6e4d9 55%, #b3cabd 100%)",
      ink: "#22382f",
      inkMuted: "rgba(34,56,47,0.68)",
      effect: "sheep",
    },
    envelope: {
      body: "#8f2f47",
      flap: "#7b263b",
      inner: "#f3e6c8",
      seal: "#d6a648",
      sealInk: "#5a1626",
      sealMark: "福",
      ink: "#fbeed6",
    },
    card: {
      paper: "#fcfaf2",
      ink: "#26302b",
      inkMuted: "#77857b",
      accent: "#8f2f47",
      font: "serif",
    },
    og: { background: "#cfdfd4", ink: "#22382f", accent: "#8f2f47" },
  },
  letter: {
    id: "letter",
    name: "손편지",
    defaultTitle: "너에게 쓰는 편지",
    tagline: "꾹꾹 눌러 쓴 손편지",
    page: {
      solid: "#e8d4c6",
      background:
        "radial-gradient(100% 80% at 50% 0%, #fbf3ee 0%, #f2e4da 60%, #e8d4c6 100%)",
      ink: "#4a3628",
      inkMuted: "rgba(74,54,40,0.55)",
      effect: "petals",
    },
    envelope: {
      body: "#d8b896",
      flap: "#cba984",
      inner: "#f6ece0",
      seal: "#7a4b3a",
      sealInk: "#f4e2cf",
      sealMark: "♥",
      ink: "#4a3628",
    },
    card: {
      paper: "#fffdf8",
      ink: "#3b2c22",
      inkMuted: "#9b8676",
      accent: "#a0614a",
      font: "hand",
    },
    og: { background: "#f2e4da", ink: "#3b2c22", accent: "#a0614a" },
  },
};

export function getTemplate(id: TemplateId): Template {
  return TEMPLATES[id];
}
