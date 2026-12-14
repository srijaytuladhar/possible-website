import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NewsPageContent from "@/components/NewsPageContent";
import { query } from "@/lib/db";
import { toArticle, articlePath, articleImageSrc } from "@/lib/news";

type Props = { params: Promise<{ slug: string }> };

// Cached so the metadata and the page share one database read
const getArticle = cache(async (slug: string) => {
  const res = await query("SELECT * FROM news_articles WHERE slug = $1 AND is_published = true", [slug]);
  return res.rows[0] ? toArticle(res.rows[0]) : null;
});

/** The title, summary and picture that LinkedIn, Facebook and X show for a shared article */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle(decodeURIComponent((await params).slug));
  if (!article) return {};

  const title = article.title;
  const description = article.desc;
  const images = [articleImageSrc(article.image)];

  return {
    title,
    description,
    openGraph: { title, description, images, type: "article", siteName: "Possible Health", url: articlePath(article) },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle(decodeURIComponent((await params).slug));
  if (!article) notFound();

  return <NewsPageContent key={article.id} initialArticle={article} />;
}
