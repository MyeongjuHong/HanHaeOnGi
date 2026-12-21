import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CardExperience } from "@/components/card/CardExperience";
import { Backdrop } from "@/components/effects/Backdrop";
import { getAllCards, getCard } from "@/lib/cards/source";
import { SITE_NAME } from "@/lib/site";
import { getTemplate } from "@/lib/templates";

type Props = { params: Promise<{ slug: string }> };

// 모든 카드를 빌드 시점에 정적 생성한다. (데모 카드가 항상 있으므로 빈 배열이 되지 않음)
export function generateStaticParams() {
  return getAllCards().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const card = getCard(slug);
  if (!card) return { title: "카드를 찾을 수 없어요" };

  const template = getTemplate(card.template);
  const title = `To. ${card.to} — ${card.from}님의 카드가 도착했어요`;
  const description = `${template.tagline} · 눌러서 봉투를 열어보세요 💌`;

  return {
    title: { absolute: title },
    description,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "ko_KR",
      title,
      description,
      url: `/c/${card.slug}`,
    },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: `/c/${card.slug}` },
  };
}

export default async function CardPage({ params }: Props) {
  const { slug } = await params;
  const card = getCard(slug);
  if (!card) notFound();

  const template = getTemplate(card.template);
  return (
    <>
      <Backdrop template={template} />
      <CardExperience card={card} template={template} />
    </>
  );
}
