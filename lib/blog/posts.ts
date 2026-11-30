import type { Locale } from "@/lib/i18n/shared";

/** Blog posts are plain data rather than MDX so the same source can feed
 * the rendered article, the /blog index, the sitemap, and the JSON-LD
 * (BlogPosting + FAQPage) without a markdown pipeline. Each post has a
 * separate block list per locale - the zh and en versions are written for
 * their own readers (e.g. the zh one mentions 婚宴 customs) rather than
 * being word-for-word translations, so their structures can differ. Slugs
 * are shared across locales so /blog/<slug> and /en/blog/<slug> are each
 * other's hreflang alternates. */

export type Bilingual = Record<Locale, string>;

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "tip"; text: string };

export type BlogPost = {
  slug: string;
  /** ISO date (YYYY-MM-DD). */
  publishedAt: string;
  updatedAt: string;
  title: Bilingual;
  /** Used for <meta description>, the index card, and JSON-LD. */
  description: Bilingual;
  /** Answer-first summary shown at the top of the article - written so a
   * search/AI engine quoting only this block still gets a complete,
   * correct answer. */
  keyTakeaways: Record<Locale, string[]>;
  readingMinutes: Record<Locale, number>;
  keywords: Record<Locale, string[]>;
  content: Record<Locale, Block[]>;
  faqs: { question: Bilingual; answer: Bilingual }[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "digital-vs-paper-wedding-invitations",
    publishedAt: "2026-11-30",
    updatedAt: "2026-11-30",
    title: {
      zh: "電子喜帖 vs 紙本喜帖：費用、時間與禮數完整比較",
      en: "Digital vs Paper Wedding Invitations: Cost, Time and Etiquette Compared",
    },
    description: {
      zh: "電子喜帖跟紙本喜帖該怎麼選？從費用、製作時間、RSVP 管理、長輩接受度與環保五個面向完整比較，並教你如何混搭兩者。",
      en: "Should you send digital or paper wedding invitations? We compare cost, lead time, RSVP tracking, etiquette and sustainability - and explain how to combine both.",
    },
    keyTakeaways: {
      zh: [
        "電子喜帖最大的優勢是省錢、省時、可隨時修改，並能直接線上收集 RSVP。",
        "紙本喜帖的優勢在於實體紀念價值，以及部分長輩較習慣收到紙本。",
        "最實際的做法是「混搭」：多數賓客寄電子喜帖，少數長輩與重要親友另外準備少量紙本。",
        "電子喜帖不等於不夠正式——設計質感、措辭與發送方式才是決定禮數的關鍵。",
      ],
      en: [
        "Digital invitations save money and time, can be updated at any point, and collect RSVPs online for you.",
        "Paper invitations win on keepsake value, and some older guests still prefer them.",
        "The most practical approach is a hybrid: digital for most guests, a small paper print run for grandparents and VIPs.",
        "Digital doesn't mean less formal - design, wording and how you send it matter far more than the medium.",
      ],
    },
    readingMinutes: { zh: 6, en: 6 },
    keywords: {
      zh: ["電子喜帖", "紙本喜帖", "電子喜帖 推薦", "喜帖 費用", "線上喜帖"],
      en: ["digital wedding invitations", "paper vs digital wedding invitations", "online wedding invitations UK", "wedding invitation cost"],
    },
    content: {
      zh: [
        { type: "p", text: "籌備婚禮時，「喜帖要做紙本還是電子？」幾乎是每對新人都會遇到的問題。紙本喜帖有傳統的儀式感，電子喜帖則方便、環保又能即時收回覆。這篇文章從五個面向幫你比較，最後再分享多數新人實際採用的「混搭」做法。" },
        { type: "h2", text: "一張表看懂：電子喜帖 vs 紙本喜帖" },
        {
          type: "table",
          head: ["比較項目", "電子喜帖", "紙本喜帖"],
          rows: [
            ["費用", "一次性費用，賓客人數不影響價格", "依張數計價，還要加上信封、郵資"],
            ["製作時間", "幾分鐘到一天即可完成", "設計、打樣、印刷、寄送，通常需數週"],
            ["修改彈性", "婚期或場地異動可隨時更新", "印好就無法修改，只能重印或另行通知"],
            ["RSVP 回覆", "賓客線上回覆，人數自動統計", "需靠回函卡、電話或訊息逐一確認"],
            ["海外賓客", "一個連結即可送達，加入行事曆時自動換算時區", "國際郵寄費用高、時間長，還可能寄丟"],
            ["紀念價值", "可保存相簿與互動回憶", "可實體收藏，長輩較有感"],
            ["環保", "零紙張、零運輸", "印刷與寄送會產生紙張與碳排"],
          ],
        },
        { type: "h2", text: "1. 費用：電子喜帖通常便宜很多" },
        { type: "p", text: "紙本喜帖的成本會隨著賓客人數增加：每一份都要計算卡片、信封、內頁、封蠟或燙金等加工，再加上郵資。以在英國舉辦、邀請上百位賓客的婚禮來說，印刷加郵寄動輒數百英鎊。電子喜帖則多半是固定費用——以 The Vow Page 摯頁為例，設計與預覽免費，正式發布只需一次性 £39，不論邀請 30 位還是 300 位賓客都一樣。" },
        { type: "h2", text: "2. 時間：電子喜帖讓你晚一點決定也沒關係" },
        { type: "p", text: "紙本喜帖從挑款式、確認文字、打樣、印刷到寄出，通常要預留 4 到 8 週；如果發現錯字，還得重新來過。電子喜帖可以在幾分鐘內完成初版，之後慢慢調整，就算婚禮前兩週才確定接駁車資訊，也能隨時補上。" },
        { type: "h2", text: "3. RSVP 管理：電子喜帖最省心的地方" },
        { type: "p", text: "籌備婚禮最耗神的往往不是設計，而是「到底誰會來、會來幾位、有沒有人吃素」。紙本喜帖得靠回函卡或一個個打電話確認；電子喜帖可以讓賓客直接在喜帖上填寫出席與人數，新人在後台就能看到即時統計，桌數與餐點安排也更有依據。" },
        { type: "tip", text: "小提醒：在 RSVP 表單加上「飲食需求」與「攜伴人數」欄位，之後跟婚宴場地確認時會輕鬆很多。" },
        { type: "h2", text: "4. 禮數：電子喜帖會不會不夠正式？" },
        { type: "p", text: "這是很多新人最擔心的一點，尤其是要邀請長輩時。其實現在的婚禮文化已經普遍接受電子喜帖，關鍵在於：喜帖本身是否有質感、措辭是否得體，以及是不是「專程」發送，而不是丟在群組裡就算了。像是拆信封、封蠟、刮刮卡揭曉婚期等互動設計，反而能讓收到的人感受到用心。" },
        { type: "p", text: "對於比較傳統的長輩，建議除了傳連結之外，再親自打一通電話或當面邀請，必要時另外準備一份紙本，禮數就很周到了。" },
        { type: "h2", text: "5. 環保：越來越多新人在意的價值" },
        { type: "p", text: "一份紙本喜帖從印刷到寄送都會產生資源消耗，而且大多數在婚禮後就被丟棄。選擇電子喜帖，是新人實踐永續理念最簡單的方式之一。" },
        { type: "h2", text: "最實際的做法：電子為主、紙本為輔" },
        { type: "p", text: "如果你還在猶豫，可以參考多數新人的做法：" },
        {
          type: "ol",
          items: [
            "先做一份電子喜帖，發給大部分親友，並用它統一收集 RSVP。",
            "針對祖父母、父母的重要長輩，另外加印 10 到 20 份紙本，親自遞送。",
            "在紙本喜帖上放一個 QR Code，連到電子喜帖，讓長輩也能看到地圖、相簿與回覆表單。",
          ],
        },
        { type: "p", text: "這樣既保有傳統的儀式感，又能享受電子喜帖在管理上的便利，預算也能控制得更好。" },
      ],
      en: [
        { type: "p", text: "Paper or digital? It's one of the first decisions couples face when planning their invitations. Paper feels traditional and tactile; digital is faster, cheaper, greener and handles RSVPs for you. Here's how they compare across five practical areas - plus the hybrid approach most couples end up choosing." },
        { type: "h2", text: "At a glance: digital vs paper wedding invitations" },
        {
          type: "table",
          head: ["", "Digital invitations", "Paper invitations"],
          rows: [
            ["Cost", "Usually a one-off fee, regardless of guest count", "Priced per invitation, plus envelopes and postage"],
            ["Lead time", "Minutes to a day", "Design, proofing, printing and posting - often several weeks"],
            ["Changes", "Update the date, venue or details at any time", "Fixed once printed - reprint or send a correction"],
            ["RSVPs", "Guests reply online; numbers are tallied automatically", "Reply cards, texts and phone calls to chase"],
            ["Guests abroad", "One link, with automatic time zone conversion", "Slow, expensive international post that can go missing"],
            ["Keepsake value", "Photos and interactive moments stay online", "A physical card to keep - many grandparents love this"],
            ["Sustainability", "No paper, no shipping", "Paper, ink and postal emissions"],
          ],
        },
        { type: "h2", text: "1. Cost: digital is usually far cheaper" },
        { type: "p", text: "Paper invitation costs scale with your guest list: each set has a card, envelope, inserts and any finishing (foil, wax seals, letterpress), plus a stamp. For a UK wedding with 100+ guests, printing and postage can easily run to several hundred pounds. Digital invitations are typically a flat fee. On The Vow Page, designing and previewing is free and publishing is a one-off £39 - the same price whether you invite 30 guests or 300." },
        { type: "h2", text: "2. Time: digital lets you decide later" },
        { type: "p", text: "Paper invitations usually need 4-8 weeks from choosing a design to posting, and a typo means starting again. A digital invitation can be drafted in minutes and refined over time, so if you only confirm the coach times two weeks before the day, you can simply add them." },
        { type: "h2", text: "3. RSVP tracking: where digital really shines" },
        { type: "p", text: "The hardest part of invitations isn't the design - it's knowing who's coming, how many plus-ones there are and who's vegetarian. With paper, that means reply cards and chasing people by phone. With a digital invitation, guests RSVP directly on the page and you see live headcounts in your dashboard, which makes table plans and catering numbers much easier." },
        { type: "tip", text: "Tip: add dietary requirements and plus-one questions to your RSVP form - your caterer will ask for both." },
        { type: "h2", text: "4. Etiquette: is a digital invitation formal enough?" },
        { type: "p", text: "Digital wedding invitations are now widely accepted in the UK, including for formal weddings. What makes an invitation feel proper is its design, its wording and how it's sent - a personal message with a beautiful invitation reads very differently from a link dropped into a group chat. Thoughtful touches such as a wax-seal envelope reveal or a scratch-to-reveal date make guests feel the effort that's gone in." },
        { type: "p", text: "For more traditional relatives, follow up the link with a phone call, or send them a printed copy as well." },
        { type: "h2", text: "5. Sustainability" },
        { type: "p", text: "Most paper invitations end up in the recycling bin shortly after the wedding. Going digital is one of the simplest ways to cut waste from your wedding without compromising on style." },
        { type: "h2", text: "The practical answer: go hybrid" },
        { type: "p", text: "If you can't decide, do what many couples do:" },
        {
          type: "ol",
          items: [
            "Create a digital invitation for most guests and use it to collect every RSVP in one place.",
            "Order a small print run (10-20 copies) for grandparents and VIPs, and hand-deliver them where you can.",
            "Add a QR code to the printed version that links to your digital invitation, so everyone can see the map, photos and RSVP form.",
          ],
        },
        { type: "p", text: "You keep the sense of occasion of paper while getting the convenience - and the savings - of digital." },
      ],
    },
    faqs: [
      {
        question: { zh: "用電子喜帖邀請長輩會不禮貌嗎？", en: "Is it rude to send a digital wedding invitation to older relatives?" },
        answer: {
          zh: "不會。電子喜帖已經相當普遍，重點是喜帖有質感、措辭得體，並且親自發送。對傳統長輩可以再打電話邀請，或另外準備少量紙本。",
          en: "No. Digital invitations are now common, and what matters is that the invitation is well designed, well worded and sent personally. For traditional relatives, follow up with a call or a small printed copy.",
        },
      },
      {
        question: { zh: "電子喜帖可以跟紙本喜帖一起用嗎？", en: "Can I use digital and paper invitations together?" },
        answer: {
          zh: "可以，而且很推薦。多數賓客寄電子喜帖，長輩另外寄紙本，並在紙本上放 QR Code 連到電子喜帖，統一用線上表單收 RSVP。",
          en: "Yes, and it works well. Send digital invitations to most guests, a few printed ones to older relatives, and put a QR code on the printed version so all RSVPs come through the same online form.",
        },
      },
      {
        question: { zh: "電子喜帖大概多少錢？", en: "How much does a digital wedding invitation cost?" },
        answer: {
          zh: "各平台不同，多數是一次性費用或訂閱制。The Vow Page 摯頁可以免費設計與預覽，正式發布為一次性 £39，賓客人數不限。",
          en: "It varies by platform - most charge a one-off fee or a subscription. On The Vow Page, designing and previewing is free and publishing is a one-off £39 with no limit on guests.",
        },
      },
    ],
  },
  {
    slug: "wedding-rsvp-guide",
    publishedAt: "2026-11-30",
    updatedAt: "2026-11-30",
    title: {
      zh: "婚禮 RSVP 怎麼收？截止日、表單欄位與催覆技巧完整指南",
      en: "How to Collect Wedding RSVPs: Deadlines, Questions and Chasing Guests",
    },
    description: {
      zh: "婚禮 RSVP 是什麼？截止日該訂在哪一天、表單要問哪些問題、賓客遲遲不回覆怎麼辦？一篇整理新人最實用的 RSVP 管理方法。",
      en: "What does RSVP mean on a wedding invitation, when should the deadline be, which questions should you ask, and how do you chase guests who don't reply? A practical guide.",
    },
    keyTakeaways: {
      zh: [
        "RSVP 是法文「Répondez s'il vous plaît」的縮寫，意思是「敬請回覆」。",
        "RSVP 截止日建議訂在婚禮前 4 到 6 週，並比婚宴場地要求的確認日再提早 1 到 2 週。",
        "表單只問必要的問題：是否出席、出席人數、飲食需求，其他可選填。",
        "截止前一週主動提醒尚未回覆的賓客，通常就能收齊大部分回覆。",
      ],
      en: [
        "RSVP stands for the French “Répondez s'il vous plaît” - “please reply”.",
        "Set your RSVP deadline 4-6 weeks before the wedding, and 1-2 weeks before your venue or caterer needs final numbers.",
        "Only ask what you need: attending or not, number of guests, dietary requirements - everything else optional.",
        "A friendly reminder a week before the deadline usually brings in most outstanding replies.",
      ],
    },
    readingMinutes: { zh: 5, en: 5 },
    keywords: {
      zh: ["婚禮 RSVP", "RSVP 是什麼", "喜帖 回覆", "婚禮 出席 統計", "線上 RSVP"],
      en: ["wedding RSVP", "RSVP deadline wedding", "online wedding RSVP", "what does RSVP mean"],
    },
    content: {
      zh: [
        { type: "p", text: "喜帖發出去之後，接下來最重要的就是收 RSVP。賓客人數會直接影響桌數、餐點、座位安排與預算，所以越早、越準確掌握越好。這篇整理了 RSVP 的意思、截止日怎麼訂、表單該問什麼，以及遇到「已讀不回」時的應對方式。" },
        { type: "h2", text: "RSVP 是什麼意思？" },
        { type: "p", text: "RSVP 來自法文「Répondez s'il vous plaît」，意思是「敬請回覆」。喜帖上寫 RSVP，代表新人請賓客在某個日期之前告知是否出席。傳統做法是附上回函卡，現在則越來越多新人直接用電子喜帖的線上表單收集。" },
        { type: "h2", text: "RSVP 截止日該訂在什麼時候？" },
        { type: "p", text: "建議把截止日訂在婚禮前 4 到 6 週。最簡單的推算方式是：先問婚宴場地或外燴「最晚什麼時候要確認人數」，再往前推 1 到 2 週，預留催覆與整理名單的時間。" },
        {
          type: "table",
          head: ["時間點", "要做的事"],
          rows: [
            ["婚禮前 8–12 週", "發出喜帖，註明 RSVP 截止日"],
            ["婚禮前 5–6 週", "RSVP 截止，整理出席名單"],
            ["截止前 1 週", "提醒尚未回覆的賓客"],
            ["婚禮前 3–4 週", "向場地確認最終人數與餐點"],
            ["婚禮前 1–2 週", "完成座位表"],
          ],
        },
        { type: "h2", text: "RSVP 表單要問哪些問題？" },
        { type: "p", text: "問題越少，賓客越願意馬上填完。建議分成「必填」與「選填」：" },
        { type: "h3", text: "必填" },
        { type: "ul", items: ["姓名（方便對照賓客名單）", "是否出席", "出席人數（含攜伴、小孩）"] },
        { type: "h3", text: "選填" },
        { type: "ul", items: ["飲食需求：素食、過敏、不吃牛等", "是否需要兒童座椅", "是否需要接駁或住宿資訊", "想對新人說的話"] },
        { type: "tip", text: "小提醒：如果只有部分賓客可以攜伴，請在喜帖或邀請訊息中寫清楚受邀者姓名，並把賓客名單建好，這樣就能一眼對照誰回覆了、誰還沒回覆，也比較不會出現意料之外的「+1」。" },
        { type: "h2", text: "賓客一直不回覆怎麼辦？" },
        { type: "p", text: "幾乎每場婚禮都會有一部分賓客忘記回覆，這很正常。可以這樣處理：" },
        {
          type: "ol",
          items: [
            "截止前一週，傳一則簡短、友善的提醒訊息，並附上喜帖連結。",
            "截止日過後，針對還沒回覆的人個別聯絡，長輩可以請父母協助詢問。",
            "真的聯絡不上的，先依「可能出席」估算，並跟場地確認是否能保留些微調整空間。",
          ],
        },
        { type: "p", text: "提醒訊息範例：「嗨！我們正在整理婚禮人數，想跟你確認一下能不能來～方便的話在 X 月 X 日前點這個連結回覆就好，謝謝你！」" },
        { type: "h2", text: "紙本回函 vs 線上 RSVP" },
        { type: "p", text: "紙本回函卡需要賓客填寫、寄回，新人還得自己手動整理成表格，遺失或寄晚的狀況也很常見。線上 RSVP 讓賓客點開喜帖就能直接回覆，新人可以在後台即時看到出席、不出席與尚未回覆的名單，也能匯出成 CSV 交給婚宴場地或婚顧。" },
        { type: "p", text: "The Vow Page 摯頁的電子喜帖內建 RSVP 表單（出席與否、大人與小孩人數、飲食需求、給新人的話）與賓客名單管理，賓客不需要下載 App 或註冊帳號，點連結就能回覆。" },
      ],
      en: [
        { type: "p", text: "Once your invitations are out, collecting RSVPs becomes the job that matters most. Your final headcount drives table numbers, catering, seating and budget, so the sooner and more accurately you have it, the better. This guide covers what RSVP means, how to set a deadline, what to ask, and what to do when guests don't reply." },
        { type: "h2", text: "What does RSVP mean?" },
        { type: "p", text: "RSVP comes from the French “Répondez s'il vous plaît” - “please reply”. On a wedding invitation it asks guests to tell you, by a set date, whether they'll attend. Traditionally that meant a reply card; today many couples collect replies through an online form on their digital invitation." },
        { type: "h2", text: "When should the RSVP deadline be?" },
        { type: "p", text: "Aim for 4-6 weeks before the wedding. The easiest way to choose a date: ask your venue or caterer when they need final numbers, then work back 1-2 weeks to leave time for chasing late replies and finalising your list." },
        {
          type: "table",
          head: ["When", "What to do"],
          rows: [
            ["8-12 weeks before", "Send invitations with a clear RSVP date"],
            ["5-6 weeks before", "RSVP deadline - finalise your guest list"],
            ["1 week before the deadline", "Remind anyone who hasn't replied"],
            ["3-4 weeks before", "Confirm final numbers and menus with your venue"],
            ["1-2 weeks before", "Finish the seating plan"],
          ],
        },
        { type: "h2", text: "What questions should a wedding RSVP form ask?" },
        { type: "p", text: "The fewer questions, the faster guests reply. Split them into required and optional:" },
        { type: "h3", text: "Required" },
        { type: "ul", items: ["Name (so you can match replies to your guest list)", "Attending or not", "Number attending (including plus-ones and children)"] },
        { type: "h3", text: "Optional" },
        { type: "ul", items: ["Dietary requirements and allergies", "Whether they need a high chair", "Whether they'd like transport or accommodation details", "A message for the couple"] },
        { type: "tip", text: "Tip: if only some guests are invited with a plus-one, name exactly who is invited in your message, and build a guest list so you can see at a glance who has and hasn't replied - it also helps avoid surprise extra guests." },
        { type: "h2", text: "What if guests don't RSVP?" },
        { type: "p", text: "Every wedding has a few guests who forget to reply. Here's a gentle process:" },
        {
          type: "ol",
          items: [
            "A week before the deadline, send a short, friendly reminder with the invitation link.",
            "After the deadline, contact anyone outstanding individually - parents can help with older relatives.",
            "For anyone you still can't reach, plan as if they may attend and ask your venue how much flexibility you have on final numbers.",
          ],
        },
        { type: "p", text: "Example reminder: “Hi! We're finalising numbers for the wedding and wanted to check whether you can make it. If you could reply using this link by [date], that would be a huge help - thank you!”" },
        { type: "h2", text: "Reply cards vs online RSVPs" },
        { type: "p", text: "Reply cards have to be filled in and posted back, then typed up by you - and some inevitably arrive late or get lost. Online RSVPs let guests reply straight from the invitation, and you can see who's attending, who's declined and who hasn't replied in real time, then export the list as a CSV for your venue or planner." },
        { type: "p", text: "Every invitation on The Vow Page includes a built-in RSVP form (attendance, number of adults and children, dietary requirements and a message for the couple) plus a guest list. Guests don't need an app or an account - they just open the link and reply." },
      ],
    },
    faqs: [
      {
        question: { zh: "婚禮 RSVP 截止日要訂多早？", en: "How far in advance should the wedding RSVP deadline be?" },
        answer: {
          zh: "建議在婚禮前 4 到 6 週，並比婚宴場地要求確認人數的日期早 1 到 2 週。",
          en: "Around 4-6 weeks before the wedding, and 1-2 weeks before your venue or caterer needs final numbers.",
        },
      },
      {
        question: { zh: "RSVP 表單一定要問飲食需求嗎？", en: "Should a wedding RSVP ask about dietary requirements?" },
        answer: {
          zh: "建議要問。婚宴場地通常需要提前知道素食與過敏人數，在 RSVP 一次收集最省事。",
          en: "Yes. Most venues and caterers need vegetarian, vegan and allergy numbers in advance, so it's easiest to collect them with the RSVP.",
        },
      },
      {
        question: { zh: "賓客用線上 RSVP 需要註冊帳號嗎？", en: "Do guests need an account to RSVP online?" },
        answer: {
          zh: "在 The Vow Page 摯頁不需要。賓客點開喜帖連結就能直接回覆，不用下載 App 也不用註冊。",
          en: "Not on The Vow Page. Guests open the invitation link and reply directly - no app or account needed.",
        },
      },
    ],
  },
  {
    slug: "when-to-send-wedding-invitations",
    publishedAt: "2026-11-30",
    updatedAt: "2026-11-30",
    title: {
      zh: "喜帖什麼時候發？婚禮邀請時間表與海外賓客注意事項",
      en: "When to Send Wedding Invitations: A Timeline (Including Guests Abroad)",
    },
    description: {
      zh: "喜帖要提前多久發？一般婚禮、海外婚禮與有海外賓客時的發送時間表，以及電子喜帖如何幫你處理時區、地圖與資訊更新。",
      en: "How far in advance should you send wedding invitations? A clear timeline for local and destination weddings, plus how to handle guests travelling from abroad and different time zones.",
    },
    keyTakeaways: {
      zh: [
        "一般婚禮：喜帖建議在婚禮前 2 到 3 個月發出（最晚 6 到 8 週前）。",
        "有海外賓客或在海外舉辦婚禮：建議 6 到 12 個月前先發「Save the Date」，3 個月前再發正式喜帖。",
        "發送前先確認日期、場地、儀式時間與 RSVP 截止日，避免反覆修改。",
        "電子喜帖可以自動判斷場地時區、讓賓客一鍵加入行事曆、顯示地圖，並在資訊異動時即時更新，特別適合有海外賓客的婚禮。",
      ],
      en: [
        "For most UK weddings, send invitations 2-3 months before the day (no later than 6-8 weeks).",
        "For destination weddings or many overseas guests, send a save-the-date 6-12 months ahead and invitations about 3 months before.",
        "Lock in the date, venue, ceremony time and RSVP deadline before sending to avoid corrections.",
        "Digital invitations can handle time zones, let guests add the day to their calendar, show a map and update instantly - ideal when guests are travelling from abroad.",
      ],
    },
    readingMinutes: { zh: 5, en: 5 },
    keywords: {
      zh: ["喜帖 什麼時候發", "喜帖 提前多久", "Save the Date", "海外婚禮 喜帖", "婚禮 時間表"],
      en: ["when to send wedding invitations", "how far in advance send wedding invitations UK", "save the date timeline", "destination wedding invitations"],
    },
    content: {
      zh: [
        { type: "p", text: "喜帖發太早，賓客容易忘記；發太晚，大家可能已經有其他安排，海外親友更是來不及訂機票。這篇整理了不同情況下的發送時間建議，幫你排出最剛好的婚禮邀請時間表。" },
        { type: "h2", text: "喜帖要提前多久發？" },
        {
          type: "table",
          head: ["婚禮類型", "Save the Date", "正式喜帖", "RSVP 截止"],
          rows: [
            ["本地婚禮", "可省略，或 4–6 個月前", "2–3 個月前", "4–6 週前"],
            ["有不少外地／海外賓客", "6–8 個月前", "3 個月前", "6 週前"],
            ["海外婚禮（Destination wedding）", "8–12 個月前", "3–4 個月前", "8 週前"],
            ["假日或旺季婚禮（如 12 月、夏季週末）", "6 個月前", "3 個月前", "6 週前"],
          ],
        },
        { type: "p", text: "華人婚禮習慣上會在婚禮前 1 到 2 個月發帖，但如果賓客分散在英國、香港、台灣等不同地方，建議提早到 3 個月前，並先發一則 Save the Date 讓大家預留時間。" },
        { type: "h2", text: "Save the Date 是什麼？需要嗎？" },
        { type: "p", text: "Save the Date 是正式喜帖之前的「預告」，只需要告訴賓客日期與城市，請他們先把時間空下來。如果你的婚禮在旅遊旺季、需要賓客搭飛機，或是婚期剛好在連假附近，就非常建議先發。" },
        { type: "h2", text: "發喜帖前的檢查清單" },
        {
          type: "ul",
          items: [
            "婚禮日期與儀式、宴客開始時間已確定",
            "場地名稱與完整地址已確認",
            "RSVP 截止日已訂好（參考場地確認人數的期限）",
            "服裝要求（Dress code）、是否開放攜伴與兒童已決定",
            "交通、停車、住宿等資訊（可以之後再補）",
            "新人姓名、雙方家長稱謂的寫法已跟家人確認",
          ],
        },
        { type: "h2", text: "有海外賓客時要特別注意的事" },
        { type: "h3", text: "1. 時區" },
        { type: "p", text: "如果你在倫敦舉辦婚禮，香港或台灣的親友看到「下午 2 點」時，可能會搞不清楚是哪裡的時間，尤其是要線上觀看儀式的時候。The Vow Page 摯頁的電子喜帖會依場地位置自動判斷時區，明確以婚禮當地時間顯示；賓客一鍵加入 Google 日曆或手機行事曆時，也會自動換算成他們所在地的時間。" },
        { type: "h3", text: "2. 地圖與交通" },
        { type: "p", text: "海外賓客對當地不熟，喜帖上最好直接附上地圖、最近的車站或機場資訊。電子喜帖只要輸入場地名稱，就能自動標出地圖位置。" },
        { type: "h3", text: "3. 簽證與機票" },
        { type: "p", text: "部分賓客可能需要辦理簽證，或需要提早請假、訂機票。越早通知越好，這也是 Save the Date 最主要的用途。" },
        { type: "h2", text: "電子喜帖可以晚一點發嗎？" },
        { type: "p", text: "電子喜帖沒有印刷與郵寄時間，所以可以在資訊確定後馬上發出，但建議仍依照上面的時間表發送，給賓客足夠的時間安排。另一個好處是：如果之後時間或場地有異動，可以直接更新喜帖內容，賓客再打開連結就會看到最新資訊，不用重新寄送。" },
        { type: "tip", text: "小提醒：資訊有重大變更時（例如婚期或場地），除了更新喜帖，也記得另外傳訊息通知已經回覆的賓客。" },
      ],
      en: [
        { type: "p", text: "Send invitations too early and guests forget; too late and they've already made plans - or can't get flights. Here's when to send save-the-dates and invitations for different kinds of weddings, so you can build a timeline that works." },
        { type: "h2", text: "How far in advance should you send wedding invitations?" },
        {
          type: "table",
          head: ["Type of wedding", "Save-the-date", "Invitation", "RSVP deadline"],
          rows: [
            ["Local UK wedding", "Optional, or 4-6 months before", "2-3 months before", "4-6 weeks before"],
            ["Many guests travelling / from abroad", "6-8 months before", "3 months before", "6 weeks before"],
            ["Destination wedding", "8-12 months before", "3-4 months before", "8 weeks before"],
            ["Peak dates (December, summer weekends, bank holidays)", "6 months before", "3 months before", "6 weeks before"],
          ],
        },
        { type: "p", text: "The traditional UK rule of thumb is 6-8 weeks before the wedding, but with busier calendars and more guests travelling, most couples now send invitations 2-3 months ahead." },
        { type: "h2", text: "What is a save-the-date, and do you need one?" },
        { type: "p", text: "A save-the-date is a short heads-up sent before the formal invitation, with just the date and location, asking guests to keep the day free. It's strongly recommended if your wedding is abroad, during peak season, near a bank holiday, or if many guests will need to fly." },
        { type: "h2", text: "Checklist before you send invitations" },
        {
          type: "ul",
          items: [
            "Date and ceremony/reception start times confirmed",
            "Venue name and full address confirmed",
            "RSVP deadline set (based on your venue's final-numbers date)",
            "Dress code, plus-ones and children decided",
            "Travel, parking and accommodation details (these can be added later)",
            "Names and wording agreed with both families",
          ],
        },
        { type: "h2", text: "Inviting guests from abroad" },
        { type: "h3", text: "1. Time zones" },
        { type: "p", text: "If you're marrying in London, a relative in Hong Kong or New York reading “2pm” may not know whose 2pm you mean - especially if they're watching a livestream. Invitations on The Vow Page detect the venue's time zone automatically and show the time in the venue's local time; when guests add the wedding to Google Calendar or their phone calendar, it converts to their own time zone." },
        { type: "h3", text: "2. Maps and travel" },
        { type: "p", text: "Guests unfamiliar with the area need a map and the nearest station or airport. On a digital invitation, typing in the venue name is enough to drop a map pin." },
        { type: "h3", text: "3. Visas and flights" },
        { type: "p", text: "Some guests may need a visa, time off work or long-haul flights. The earlier they know, the better - that's exactly what a save-the-date is for." },
        { type: "h2", text: "Can you send digital invitations later?" },
        { type: "p", text: "Digital invitations skip printing and postage, so you can send them the moment your details are confirmed - but it's still best to follow the timeline above so guests have time to plan. The other advantage: if a time or venue changes, you update the invitation once and everyone sees the latest version when they open the link." },
        { type: "tip", text: "Tip: for major changes like a new date or venue, update the invitation and also message guests who've already replied." },
      ],
    },
    faqs: [
      {
        question: { zh: "喜帖最晚什麼時候要發？", en: "What's the latest you can send wedding invitations?" },
        answer: {
          zh: "建議最晚在婚禮前 6 到 8 週發出，讓賓客有時間安排並在截止日前回覆 RSVP。有海外賓客的話要再提早。",
          en: "Ideally no later than 6-8 weeks before the wedding, so guests can plan and reply before your RSVP deadline. Send earlier if guests are travelling from abroad.",
        },
      },
      {
        question: { zh: "Save the Date 一定要發嗎？", en: "Do I need to send a save-the-date?" },
        answer: {
          zh: "不一定。本地、規模較小的婚禮可以省略；如果是海外婚禮、旺季婚禮或有很多需要搭飛機的賓客，就很建議先發。",
          en: "Not always. For small local weddings you can skip it, but it's strongly recommended for destination weddings, peak dates or when many guests need to fly.",
        },
      },
      {
        question: { zh: "喜帖發出後婚期改了怎麼辦？", en: "What if the details change after invitations go out?" },
        answer: {
          zh: "電子喜帖可以直接在後台更新，賓客打開連結就會看到新資訊；重大變更建議另外傳訊息通知已回覆的賓客。",
          en: "With a digital invitation you can update the details in your dashboard and guests see the change instantly. For major changes, also message guests who have already replied.",
        },
      },
    ],
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

/** Newest first. */
export function sortedPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export const blogCopy = {
  eyebrow: { zh: "journal", en: "journal" },
  indexTitle: { zh: "婚禮籌備部落格", en: "Wedding Planning Journal" },
  indexIntro: {
    zh: "從喜帖、RSVP 到婚禮時間表，整理新人籌備婚禮最常遇到的問題與實用建議。",
    en: "Practical advice on wedding invitations, RSVPs and planning timelines - written for couples getting ready for the big day.",
  },
  indexMetaTitle: { zh: "婚禮籌備部落格｜電子喜帖、RSVP 與婚禮時間表｜The Vow Page 摯頁", en: "Wedding Planning Journal | Invitations, RSVPs & Timelines | The Vow Page" },
  indexMetaDescription: {
    zh: "The Vow Page 摯頁婚禮籌備部落格：電子喜帖與紙本喜帖比較、婚禮 RSVP 管理、喜帖發送時間表等實用指南。",
    en: "The Vow Page journal: practical guides to digital vs paper wedding invitations, collecting RSVPs, and when to send your invitations.",
  },
  home: { zh: "首頁", en: "Home" },
  blog: { zh: "部落格", en: "Journal" },
  readMore: { zh: "閱讀全文", en: "Read article" },
  minRead: { zh: (n: number) => `約 ${n} 分鐘閱讀`, en: (n: number) => `${n} min read` },
  keyTakeaways: { zh: "重點摘要", en: "Key takeaways" },
  faqTitle: { zh: "常見問題", en: "Frequently asked questions" },
  published: { zh: "發布於", en: "Published" },
  by: { zh: "The Vow Page 摯頁編輯團隊", en: "The Vow Page editorial team" },
  morePosts: { zh: "延伸閱讀", en: "More from the journal" },
  ctaTitle: { zh: "準備好做你們的電子喜帖了嗎？", en: "Ready to make your invitation?" },
  ctaBody: {
    zh: "免註冊即可試做：挑選封蠟與配色、填寫婚禮資訊、預覽完整效果，滿意再發布。",
    en: "No sign-up needed to try: choose your wax seal and colours, add your details and preview the whole thing before you publish.",
  },
  ctaButton: { zh: "免費開始製作", en: "Start for free" },
};

export function formatDate(iso: string, locale: Locale): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "zh-Hant", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(d);
}
