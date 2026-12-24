import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorPageContent } from "@/components/blog/AuthorPageContent";
import { AUTHORS, authorCopy, getAuthor } from "@/lib/blog/authors";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return AUTHORS.map((author) => ({ slug: author.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthor(slug);
  if (!author) return {};
  return buildMetadata({
    title: authorCopy.metaTitle.en(author.name.en),
    description: author.bio.en,
    path: `/en/authors/${author.slug}`,
    locale: "en",
    languagePaths: { zh: `/authors/${author.slug}`, en: `/en/authors/${author.slug}` },
    image: { url: `https://www.thevowpage.com${author.avatar}`, width: 400, height: 400 },
  });
}

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const author = getAuthor(slug);
  if (!author) notFound();
  return <AuthorPageContent author={author} locale="en" />;
}
