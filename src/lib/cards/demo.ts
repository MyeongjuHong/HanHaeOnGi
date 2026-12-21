import type { Card } from "./schema";

/**
 * 공개 데모 카드. 포트폴리오 방문자가 실제 카드를 보지 않고도 서비스를 체험할 수 있도록
 * 코드에 포함한다. (실제 친구들에게 보내는 카드는 CARDS_DATA 에만 존재)
 */
export const DEMO_CARDS: Card[] = [
  {
    slug: "demo",
    to: "당신",
    from: "한해온기",
    template: "snowy-night",
    title: "올 한 해도 고마웠어요",
    message:
      "직접 카드를 건네지 못하는 사람들에게\n작게나마 마음을 전하고 싶어서 만든 곳이에요.\n\n바쁘게 흘러간 한 해였지만\n돌아보면 곁에 있어 준 사람들 덕분에 버틸 수 있었어요.\n\n다가오는 새해에도\n따뜻한 일들만 가득하길 바랄게요.",
    date: "2026-12-24",
  },
  {
    slug: "demo-xmas",
    to: "당신",
    from: "한해온기",
    template: "classic-xmas",
    message:
      "메리 크리스마스!\n\n올해 함께해 줘서 정말 고마워요.\n따뜻한 연말 보내요 🎄",
    date: "2026-12-25",
  },
  {
    slug: "demo-newyear",
    to: "당신",
    from: "한해온기",
    template: "new-year",
    message:
      "한 해 동안 정말 고마웠어요.\n\n2027년 정미년에는\n하는 일마다 순하게, 술술 풀리기를\n늘 건강하고 웃는 날이 많기를.",
    date: "2027-01-01",
  },
  {
    slug: "demo-letter",
    to: "당신",
    from: "한해온기",
    template: "letter",
    message:
      "편지지 한 장에 다 담기엔 부족하지만,\n\n올해 고마웠던 순간들을 하나씩 떠올리며 적어 봐요.\n늘 응원하고 있어요.",
    date: "2026-12-31",
  },
];
