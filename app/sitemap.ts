import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { AUTHORS } from "@/lib/blog/authors";

type Entry = MetadataRoute.Sitemap[number];

// Only the static marketing pages and the blog - login/signup/create/
// dashboard aren't the kind of page people search for, and /w/[slug] (each
// couple's own invitation) is deliberately excluded from indexing entirely
// (see app/robots.ts and that page's generateMetadata) for their privacy.
//
// Every page is listed once per locale, each carrying the same hreflang
// pair (zh-Hant/en-GB) as the page's own <link rel="alternate"> tags.
function pair(
  zhPath: string,
  enPath: string,
  opts: Pick<Entry, "changeFrequency" | "priority"> & { lastModified: Date },
): Entry[] {
  const languages = { "zh-Hant": `${SITE_URL}${zhPath}`, "en-GB": `${SITE_URL}${enPath}` };
  return [
    { url: `${SITE_URL}${zhPath}`, ...opts, alternates: { languages } },
    { url: `${SITE_URL}${enPath}`, ...opts, alternates: { languages } },
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const latestPost = BLOG_POSTS.reduce((max, p) => (p.updatedAt > max ? p.updatedAt : max), "");
  return [
    ...pair("/", "/en", { lastModified: now, changeFrequency: "monthly", priority: 1 }),
    ...pair("/blog", "/en/blog", { lastModified: new Date(latestPost), changeFrequency: "weekly", priority: 0.8 }),
    ...BLOG_POSTS.flatMap((post) =>
      pair(`/blog/${post.slug}`, `/en/blog/${post.slug}`, {
        lastModified: new Date(post.updatedAt),
        changeFrequency: "monthly",
        priority: 0.7,
      }),
    ),
    ...AUTHORS.flatMap((author) =>
      pair(`/authors/${author.slug}`, `/en/authors/${author.slug}`, {
        lastModified: new Date(latestPost),
        changeFrequency: "monthly",
        priority: 0.4,
      }),
    ),
    ...pair("/terms", "/en/terms", { lastModified: now, changeFrequency: "yearly", priority: 0.3 }),
    ...pair("/privacy", "/en/privacy", { lastModified: now, changeFrequency: "yearly", priority: 0.3 }),
  ];
}
