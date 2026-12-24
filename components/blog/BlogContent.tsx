import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { headingFont } from "@/lib/fonts";
import type { Locale } from "@/lib/i18n/shared";
import { marketingHref } from "@/lib/i18n/marketingPaths";
import { nav } from "@/lib/i18n/dictionaries/marketing";
import { blogCopy, formatDate, sortedPosts, type BlogPost, type Block } from "@/lib/blog/posts";
import { AUTHORS, DEFAULT_AUTHOR_SLUG, authorCopy, getAuthor, type Author } from "@/lib/blog/authors";
import {
  ORGANIZATION_ID,
  SITE_URL,
  WEBSITE_ID,
  breadcrumbJsonLd,
  faqJsonLd,
  jsonLdHtml,
} from "@/lib/seo";

// Article headings deliberately use the body font (Noto Sans TC), not
// headingFont: headingFont is a hand-subsetted file covering only the
// characters in the existing marketing headings (see lib/fonts.ts), so any
// new Chinese character in a post title would silently fall back to a
// system serif. Only the wordmark - already in the subset - uses it here.

export function BlogHeader({ locale }: { locale: Locale }) {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[var(--brand-line)]/60 bg-[var(--background)]/90 px-6 py-5 backdrop-blur sm:px-10">
      <Link href={marketingHref("/", locale)} className={`${headingFont.className} text-lg text-[var(--brand-gold)]`}>
        {locale === "en" ? "The Vow Page" : "The Vow Page 摯頁"}
      </Link>
      <nav className="flex items-center gap-4 text-sm">
        <Link href={marketingHref("/blog", locale)} className="text-[var(--brand-ink-soft)] hover:text-[var(--brand-gold)]">
          {blogCopy.blog[locale]}
        </Link>
        <Link
          href="/create"
          className="rounded bg-[var(--brand-gold-dark)] px-4 py-2 text-white transition-opacity hover:opacity-90"
        >
          {nav.tryFree[locale]}
        </Link>
      </nav>
    </header>
  );
}

export function PostCard({ post, locale, headingLevel = 2 }: { post: BlogPost; locale: Locale; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const href = marketingHref(`/blog/${post.slug}`, locale);
  return (
    <article className="flex flex-col rounded-lg border border-[var(--brand-line)] bg-white/60 p-6 transition-colors hover:border-[var(--brand-gold)]">
      <p className="text-xs text-[var(--brand-ink-soft)]">
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
        {" · "}
        {blogCopy.minRead[locale](post.readingMinutes[locale])}
      </p>
      <Heading className="mt-3 text-lg font-semibold leading-snug text-foreground">
        <Link href={href} className="hover:text-[var(--brand-gold-dark)]">
          {post.title[locale]}
        </Link>
      </Heading>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--brand-ink-soft)]">{post.description[locale]}</p>
      <Link href={href} className="mt-5 text-sm text-[var(--brand-gold-dark)] underline underline-offset-4">
        {blogCopy.readMore[locale]}
      </Link>
    </article>
  );
}

export function BlogIndexContent({ locale }: { locale: Locale }) {
  const posts = sortedPosts();
  const indexPath = marketingHref("/blog", locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}${indexPath}#blog`,
    url: `${SITE_URL}${indexPath}`,
    name: blogCopy.indexTitle[locale],
    description: blogCopy.indexMetaDescription[locale],
    inLanguage: locale === "en" ? "en-GB" : "zh-Hant",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title[locale],
      url: `${SITE_URL}${marketingHref(`/blog/${p.slug}`, locale)}`,
      datePublished: p.publishedAt,
      dateModified: p.updatedAt,
    })),
  };

  return (
    <div className="flex flex-1 flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdHtml(
          breadcrumbJsonLd([
            { name: blogCopy.home[locale], path: marketingHref("/", locale) },
            { name: blogCopy.blog[locale], path: indexPath },
          ]),
        )}
      />
      <BlogHeader locale={locale} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 sm:px-10">
        <p className="text-sm uppercase tracking-[0.3em] text-[var(--brand-gold)]">{blogCopy.eyebrow[locale]}</p>
        <h1 className="mt-3 text-3xl font-semibold text-foreground sm:text-4xl">{blogCopy.indexTitle[locale]}</h1>
        <p className="mt-4 max-w-2xl text-[var(--brand-ink-soft)]">{blogCopy.indexIntro[locale]}</p>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} locale={locale} />
          ))}
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}

function renderBlock(block: Block, i: number) {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={i} className="mt-12 text-2xl font-semibold leading-snug text-foreground">
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={i} className="mt-8 text-lg font-semibold text-foreground">
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p key={i} className="mt-5 leading-relaxed text-[var(--brand-ink-soft)]">
          {block.text}
        </p>
      );
    case "ul":
      return (
        <ul key={i} className="mt-5 list-disc space-y-2 pl-6 leading-relaxed text-[var(--brand-ink-soft)] marker:text-[var(--brand-gold)]">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={i} className="mt-5 list-decimal space-y-2 pl-6 leading-relaxed text-[var(--brand-ink-soft)] marker:text-[var(--brand-gold)]">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case "tip":
      return (
        <aside
          key={i}
          className="mt-6 rounded-lg border-l-4 border-[var(--brand-gold)] bg-[var(--brand-gold)]/10 px-5 py-4 text-sm leading-relaxed text-foreground"
        >
          {block.text}
        </aside>
      );
    case "table":
      return (
        <div key={i} className="mt-6 overflow-x-auto rounded-lg border border-[var(--brand-line)]">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead className="bg-[var(--brand-gold)]/10 text-foreground">
              <tr>
                {block.head.map((h, j) => (
                  <th key={j} scope="col" className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--brand-line)] text-[var(--brand-ink-soft)]">
              {block.rows.map((row, r) => (
                <tr key={r} className="bg-white/50">
                  {row.map((cell, c) =>
                    c === 0 ? (
                      <th key={c} scope="row" className="px-4 py-3 font-medium text-foreground">
                        {cell}
                      </th>
                    ) : (
                      <td key={c} className="px-4 py-3">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function postAuthor(post: BlogPost): Author {
  return getAuthor(post.author ?? DEFAULT_AUTHOR_SLUG) ?? AUTHORS[0];
}

export function authorPath(author: Author, locale: Locale): string {
  return marketingHref(`/authors/${author.slug}`, locale);
}

/** schema.org Person for an author - the @id is the author page, so every
 * article's `author` and the author page's ProfilePage point at one node. */
export function authorJsonLd(author: Author, locale: Locale) {
  const url = `${SITE_URL}${authorPath(author, locale)}`;
  return {
    "@type": "Person",
    "@id": `${url}#person`,
    name: author.name[locale],
    url,
    image: `${SITE_URL}${author.avatar}`,
    jobTitle: author.role[locale],
    description: author.bio[locale],
    worksFor: { "@id": ORGANIZATION_ID },
    knowsAbout: author.knowsAbout,
    sameAs: author.sameAs,
  };
}

function AuthorBox({ author, locale }: { author: Author; locale: Locale }) {
  return (
    <section aria-labelledby="about-author" className="mt-14 flex gap-5 rounded-lg border border-[var(--brand-line)] bg-white/60 p-6">
      <Image
        src={author.avatar}
        alt={author.name[locale]}
        width={72}
        height={72}
        className="h-[72px] w-[72px] shrink-0 rounded-full object-cover"
      />
      <div>
        <p id="about-author" className="text-xs uppercase tracking-[0.15em] text-[var(--brand-gold-dark)]">
          {authorCopy.aboutAuthor[locale]}
        </p>
        <p className="mt-1 font-semibold text-foreground">
          <Link href={authorPath(author, locale)} className="hover:text-[var(--brand-gold-dark)]">
            {author.name[locale]}
          </Link>
        </p>
        <p className="text-sm text-[var(--brand-ink-soft)]">{author.role[locale]}</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--brand-ink-soft)]">{author.bio[locale]}</p>
      </div>
    </section>
  );
}

export function BlogPostContent({ post, locale }: { post: BlogPost; locale: Locale }) {
  const path = marketingHref(`/blog/${post.slug}`, locale);
  const url = `${SITE_URL}${path}`;
  // Capped so the related-posts grid stays a tidy 2x2 as the blog grows.
  const others = sortedPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 4);
  const faqs = post.faqs.map((f) => ({ question: f.question[locale], answer: f.answer[locale] }));
  const author = postAuthor(post);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: post.title[locale],
    description: post.description[locale],
    abstract: post.keyTakeaways[locale].join(" "),
    keywords: post.keywords[locale].join(", "),
    inLanguage: locale === "en" ? "en-GB" : "zh-Hant",
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    image: `${SITE_URL}/og.jpg`,
    author: authorJsonLd(author, locale),
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": `${SITE_URL}${marketingHref("/blog", locale)}#blog` },
  };

  return (
    <div className="flex flex-1 flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(articleJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(faqJsonLd(faqs))} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdHtml(
          breadcrumbJsonLd([
            { name: blogCopy.home[locale], path: marketingHref("/", locale) },
            { name: blogCopy.blog[locale], path: marketingHref("/blog", locale) },
            { name: post.title[locale], path },
          ]),
        )}
      />
      <BlogHeader locale={locale} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-10 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--brand-ink-soft)]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={marketingHref("/", locale)} className="hover:text-[var(--brand-gold)]">
                {blogCopy.home[locale]}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={marketingHref("/blog", locale)} className="hover:text-[var(--brand-gold)]">
                {blogCopy.blog[locale]}
              </Link>
            </li>
          </ol>
        </nav>

        <article className="mt-6">
          <header>
            <h1 className="text-3xl font-semibold leading-tight text-foreground sm:text-4xl">{post.title[locale]}</h1>
            <div className="mt-5 flex items-center gap-3">
              <Image
                src={author.avatar}
                alt=""
                width={44}
                height={44}
                priority
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
              <div className="text-sm">
                <p className="text-foreground">
                  <span className="sr-only">{authorCopy.writtenBy[locale]} </span>
                  <Link href={authorPath(author, locale)} rel="author" className="font-medium hover:text-[var(--brand-gold-dark)]">
                    {author.name[locale]}
                  </Link>
                  <span className="text-[var(--brand-ink-soft)]"> · {author.role[locale]}</span>
                </p>
                <p className="text-xs text-[var(--brand-ink-soft)]">
                  {blogCopy.published[locale]} <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
                  {" · "}
                  {blogCopy.minRead[locale](post.readingMinutes[locale])}
                </p>
              </div>
            </div>
          </header>

          <section
            aria-labelledby="key-takeaways"
            className="mt-8 rounded-lg border border-[var(--brand-line)] bg-white/60 px-6 py-5"
          >
            <h2 id="key-takeaways" className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--brand-gold-dark)]">
              {blogCopy.keyTakeaways[locale]}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground marker:text-[var(--brand-gold)]">
              {post.keyTakeaways[locale].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>

          <div className="mt-4">{post.content[locale].map(renderBlock)}</div>

          <section aria-labelledby="post-faq" className="mt-14">
            <h2 id="post-faq" className="text-2xl font-semibold text-foreground">
              {blogCopy.faqTitle[locale]}
            </h2>
            <dl className="mt-6 divide-y divide-[var(--brand-line)] border-y border-[var(--brand-line)]">
              {faqs.map((f) => (
                <div key={f.question} className="py-5">
                  <dt className="font-medium text-foreground">{f.question}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-[var(--brand-ink-soft)]">{f.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <AuthorBox author={author} locale={locale} />
        </article>

        <aside className="mt-14 rounded-2xl bg-[var(--foreground)] px-8 py-10 text-center text-[var(--background)]">
          <p className="text-2xl font-semibold">{blogCopy.ctaTitle[locale]}</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/70">{blogCopy.ctaBody[locale]}</p>
          <Link
            href="/create"
            className="mt-6 inline-block rounded bg-[var(--brand-gold)] px-8 py-3 text-white transition-opacity hover:opacity-90"
          >
            {blogCopy.ctaButton[locale]}
          </Link>
        </aside>

        {others.length > 0 && (
          <section aria-labelledby="more-posts" className="mt-14">
            <h2 id="more-posts" className="text-xl font-semibold text-foreground">
              {blogCopy.morePosts[locale]}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {others.map((p) => (
                <PostCard key={p.slug} post={p} locale={locale} headingLevel={3} />
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
