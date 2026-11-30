import { BlogIndexContent } from "@/components/blog/BlogContent";
import { blogCopy } from "@/lib/blog/posts";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: blogCopy.indexMetaTitle.en,
  description: blogCopy.indexMetaDescription.en,
  path: "/en/blog",
  locale: "en",
  languagePaths: { zh: "/blog", en: "/en/blog" },
});

export default function BlogIndexPage() {
  return <BlogIndexContent locale="en" />;
}
