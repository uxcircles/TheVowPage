import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostContent } from "@/components/blog/BlogContent";
import { BLOG_POSTS, getPost } from "@/lib/blog/posts";
import { buildMetadata } from "@/lib/seo";

// Every post is known at build time - anything else is a 404 rather than
// an on-demand render.
export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return buildMetadata({
    title: `${post.title.zh}｜The Vow Page 摯頁`,
    description: post.description.zh,
    path: `/blog/${post.slug}`,
    locale: "zh",
    languagePaths: { zh: `/blog/${post.slug}`, en: `/en/blog/${post.slug}` },
    article: { publishedTime: post.publishedAt, modifiedTime: post.updatedAt },
    keywords: post.keywords.zh,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  return <BlogPostContent post={post} locale="zh" />;
}
