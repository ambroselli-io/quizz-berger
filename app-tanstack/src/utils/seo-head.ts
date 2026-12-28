/**
 * Builds the per-route head() payload (meta / links / scripts) for TanStack Start.
 * Centralizes the OG/Twitter/canonical boilerplate so route files only declare
 * title + description (+ optional image / JSON-LD). Deeper routes override the
 * defaults set in __root.tsx (TanStack dedupes meta by name/property/title).
 */

const BASE_URL = 'https://www.quizz-du-berger.com';
const DEFAULT_OG_IMAGE = `${BASE_URL}/og_1200_630.png`;

type MetaTag = { title: string } | { name: string; content: string } | { property: string; content: string };

interface SeoInput {
  title: string;
  description?: string;
  /** Path (e.g. "/candidat/x") or absolute URL. Emits <link rel=canonical> + og:url. */
  canonicalPath?: string;
  ogImage?: string;
  ogType?: string;
  /** One or more JSON-LD objects rendered as <script type="application/ld+json">. */
  jsonLd?: object | object[];
  /** e.g. "noindex, follow". Omit to stay indexable (no robots meta emitted). */
  robots?: string;
}

const API_BASE = import.meta.env.DEV ? 'http://localhost:5179' : 'https://api.quizz-du-berger.com';

/** Card of one question with its answers, rendered by the API. `answerIndex` highlights one answer. */
export function questionOgImage(questionId: string, answerIndex?: number): string {
  const query = answerIndex === undefined ? '' : `?answer=${answerIndex}`;
  return `${API_BASE}/og/question/${encodeURIComponent(questionId)}.png${query}`;
}

export function canonicalUrl(path: string): string {
  if (path.startsWith('http')) return path;
  return `${BASE_URL}${path === '/' ? '' : path}`;
}

const BRAND_SUFFIX = ' | Le Quizz du Berger';
const MAX_TITLE_LENGTH = 70;

/** Drops the brand suffix when it pushes the title past what Bing and Google display (Bing flags > 70 chars). */
export function fitTitle(title: string): string {
  if (title.length <= MAX_TITLE_LENGTH || !title.endsWith(BRAND_SUFFIX)) return title;
  return title.slice(0, -BRAND_SUFFIX.length);
}

export function seoHead({
  title: rawTitle,
  description,
  canonicalPath,
  ogImage,
  ogType = 'website',
  jsonLd,
  robots,
}: SeoInput) {
  const title = fitTitle(rawTitle);
  const canonical = canonicalPath ? canonicalUrl(canonicalPath) : undefined;
  const image = ogImage || DEFAULT_OG_IMAGE;

  const meta: MetaTag[] = [{ title }];
  if (robots) meta.push({ name: 'robots', content: robots });
  if (description) meta.push({ name: 'description', content: description });
  meta.push({ property: 'og:type', content: ogType });
  meta.push({ property: 'og:title', content: title });
  if (description) meta.push({ property: 'og:description', content: description });
  meta.push({ property: 'og:image', content: image });
  if (canonical) meta.push({ property: 'og:url', content: canonical });
  meta.push({ name: 'twitter:card', content: 'summary_large_image' });
  meta.push({ name: 'twitter:title', content: title });
  if (description) meta.push({ name: 'twitter:description', content: description });
  meta.push({ name: 'twitter:image', content: image });

  const links = canonical ? [{ rel: 'canonical', href: canonical }] : [];
  const scripts = jsonLd
    ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((obj) => ({
        type: 'application/ld+json',
        children: JSON.stringify(obj),
      }))
    : [];

  return { meta, links, scripts };
}
