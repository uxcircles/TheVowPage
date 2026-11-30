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
    title: `${post.title.en} | The Vow Page`,
    description: post.description.en,
    path: `/en/blog/${post.slug}`,
    locale: "en",
    languagePaths: { zh: `/blog/${post.slug}`, en: `/en/blog/${post.slug}` },
    article: { publishedTime: post.publishedAt, modifiedTime: post.updatedAt },
    keywords: post.keywords.en,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  return <BlogPostContent post={post} locale="en" />;
}
