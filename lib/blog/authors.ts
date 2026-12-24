import type { Bilingual } from "@/lib/blog/posts";

/** Blog authors. The facts here mirror the founder bio on ux-circles.com
 * (the company that runs The Vow Page), and `sameAs` links back to it and
 * LinkedIn so search/AI engines can tie the byline to one real person. */
export type Author = {
  slug: string;
  name: Bilingual;
  avatar: string;
  role: Bilingual;
  /** One line, shown in the byline area. */
  shortBio: Bilingual;
  /** A few sentences, shown in the author box and on the author page. */
  bio: Bilingual;
  sameAs: string[];
  knowsAbout: string[];
};

export const AUTHORS: Author[] = [
  {
    slug: "chun-chuan-lin",
    name: { zh: "Chun-Chuan Lin", en: "Chun-Chuan Lin" },
    avatar: "/authors/chun-chuan-lin.webp",
    role: { zh: "摯頁創辦人・產品設計師", en: "Founder of The Vow Page · Product designer" },
    shortBio: {
      zh: "摯頁創辦人，擁有 14 年產品設計經驗，2017 年起定居倫敦。",
      en: "Founder of The Vow Page, with 14 years in product design. Based in London since 2017.",
    },
    bio: {
      zh: "Chun-Chuan Lin 是 The Vow Page 摯頁與 UX CIRCLES 的創辦人，擁有 14 年產品設計經驗，曾任金融科技平台的創始設計師，陪伴產品從 A 輪成長到 C 輪，更早之前任職於 Synology 與 Acer。2017 年起定居倫敦。摯頁源自一份為朋友親手打造的電子喜帖；現在 Chun-Chuan 把設計產品的經驗，用來幫助新人更輕鬆地籌備婚禮。",
      en: "Chun-Chuan Lin is the founder of The Vow Page and UX CIRCLES, with 14 years of product design experience - most recently as founding designer at a fintech platform from Series A to C, and before that at Synology and Acer. Chun-Chuan has lived in London since 2017. The Vow Page grew out of a digital invitation built for a friend's wedding, and Chun-Chuan now writes about making wedding planning simpler for couples.",
    },
    sameAs: ["https://ux-circles.com/#chun-chuan-lin", "https://www.linkedin.com/in/chun-chuan-lin/"],
    knowsAbout: ["Digital wedding invitations", "Wedding planning", "Product design", "UX design"],
  },
];

export const DEFAULT_AUTHOR_SLUG = "chun-chuan-lin";

export function getAuthor(slug: string): Author | undefined {
  return AUTHORS.find((a) => a.slug === slug);
}

export const authorCopy = {
  writtenBy: { zh: "作者", en: "Written by" },
  aboutAuthor: { zh: "關於作者", en: "About the author" },
  articlesBy: { zh: (name: string) => `${name} 的文章`, en: (name: string) => `Articles by ${name}` },
  metaTitle: { zh: (name: string) => `${name}｜作者介紹｜The Vow Page 摯頁`, en: (name: string) => `${name} | Author | The Vow Page` },
  viewProfile: { zh: "查看作者介紹", en: "View profile" },
};
