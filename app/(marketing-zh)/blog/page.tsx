import { BlogIndexContent } from "@/components/blog/BlogContent";
import { blogCopy } from "@/lib/blog/posts";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: blogCopy.indexMetaTitle.zh,
  description: blogCopy.indexMetaDescription.zh,
  path: "/blog",
  locale: "zh",
  languagePaths: { zh: "/blog", en: "/en/blog" },
});

export default function BlogIndexPage() {
  return <BlogIndexContent locale="zh" />;
}
