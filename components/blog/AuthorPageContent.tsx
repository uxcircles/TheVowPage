import Image from "next/image";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BlogHeader, PostCard, authorJsonLd, authorPath, postAuthor } from "@/components/blog/BlogContent";
import type { Locale } from "@/lib/i18n/shared";
import { marketingHref } from "@/lib/i18n/marketingPaths";
import { blogCopy, sortedPosts } from "@/lib/blog/posts";
import { authorCopy, type Author } from "@/lib/blog/authors";
import { SITE_URL, breadcrumbJsonLd, jsonLdHtml } from "@/lib/seo";

export function AuthorPageContent({ author, locale }: { author: Author; locale: Locale }) {
  const posts = sortedPosts().filter((p) => postAuthor(p).slug === author.slug);
  const path = authorPath(author, locale);
  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}${path}`,
    inLanguage: locale === "en" ? "en-GB" : "zh-Hant",
    mainEntity: authorJsonLd(author, locale),
  };

  return (
    <div className="flex flex-1 flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(profileJsonLd)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdHtml(
          breadcrumbJsonLd([
            { name: blogCopy.home[locale], path: marketingHref("/", locale) },
            { name: blogCopy.blog[locale], path: marketingHref("/blog", locale) },
            { name: author.name[locale], path },
          ]),
        )}
      />
      <BlogHeader locale={locale} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 sm:px-10">
        <section className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <Image
            src={author.avatar}
            alt={author.name[locale]}
            width={128}
            height={128}
            priority
            className="h-28 w-28 rounded-full object-cover sm:h-32 sm:w-32"
          />
          <div>
            <h1 className="text-3xl font-semibold text-foreground">{author.name[locale]}</h1>
            <p className="mt-1 text-[var(--brand-gold-dark)]">{author.role[locale]}</p>
            <p className="mt-4 max-w-2xl leading-relaxed text-[var(--brand-ink-soft)]">{author.bio[locale]}</p>
            <p className="mt-4 flex gap-4 text-sm">
              {author.sameAs
                .filter((u) => u.includes("linkedin.com"))
                .map((u) => (
                  <a key={u} href={u} rel="me noopener" target="_blank" className="text-[var(--brand-gold-dark)] underline underline-offset-4">
                    LinkedIn
                  </a>
                ))}
              <a href="https://ux-circles.com/" rel="noopener" target="_blank" className="text-[var(--brand-gold-dark)] underline underline-offset-4">
                UX CIRCLES
              </a>
            </p>
          </div>
        </section>

        <section aria-labelledby="author-posts" className="mt-16">
          <h2 id="author-posts" className="text-xl font-semibold text-foreground">
            {authorCopy.articlesBy[locale](author.name[locale])}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} locale={locale} headingLevel={3} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
