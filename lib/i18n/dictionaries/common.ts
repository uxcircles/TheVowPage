export const footerCopy = {
  blog: { zh: "部落格", en: "Journal" },
  terms: { zh: "服務條款", en: "Terms of Service" },
  privacy: { zh: "隱私權政策", en: "Privacy Policy" },
  // Copyright + company registration folded into one sentence/line
  // (rather than two stacked <p> blocks) - four separate footer rows
  // read as too busy. Takes the year as an argument so this stays the
  // single source of the "© {year} ..." text instead of splicing a
  // separate `copyright` key in from the JSX side.
  copyrightLine: {
    zh: (year: number) =>
      `© ${year} The Vow Page 摯頁。The Vow Page 摯頁由 UX CIRCLES Ltd（公司註冊編號 15679514，於英格蘭與威爾斯註冊）營運。註冊地址：71-75 Shelton Street, Covent Garden, London, WC2H 9JQ`,
    en: (year: number) =>
      `© ${year} The Vow Page. The Vow Page is operated by UX CIRCLES Ltd (Company No. 15679514), registered in England & Wales. Registered office: 71-75 Shelton Street, Covent Garden, London, WC2H 9JQ`,
  },
};

export const cookieConsentCopy = {
  body: {
    zh: "我們使用 cookie 來分析網站流量、改善使用體驗。",
    en: "We use cookies to analyse site traffic and improve your experience.",
  },
  privacyLink: { zh: "隱私權政策", en: "Privacy Policy" },
  accept: { zh: "接受", en: "Accept" },
  reject: { zh: "拒絕非必要 cookie", en: "Reject non-essential" },
};
