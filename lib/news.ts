export interface Article {
  id: string;
  /** Empty for the built-in sample articles, which have no page of their own */
  slug?: string;
  title: string;
  desc: string;
  content: string;
  category: string;
  date: string;
  image: string;
  author: string;
  readTime: string;
}

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&h=500&q=80';

/** A news_articles row, from the API or straight from the database */
export function toArticle(row: any): Article {
  return {
    id: String(row.id),
    slug: row.slug || undefined,
    title: row.title,
    desc: row.desc_text || row.title,
    content: row.content,
    category: row.category || 'Field Updates',
    date: new Date(row.published_date).toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    }),
    image: row.image_url || DEFAULT_IMAGE,
    author: row.author || 'Possible Health',
    readTime: row.read_time || '4 min read',
  };
}

export function articlePath(article: Article): string {
  return article.slug ? `/news/${encodeURIComponent(article.slug)}` : '/news';
}

/**
 * Image links pasted from the admin portal can be on any host, and a Google Drive "view" link is a
 * web page, not an image, so turn it into a direct image link.
 */
export function articleImageSrc(url: string): string {
  const drive = url.match(/^https?:\/\/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  return drive ? `https://drive.google.com/uc?export=view&id=${drive[1]}` : url;
}
