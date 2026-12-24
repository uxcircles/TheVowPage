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
  /** Author slug from lib/blog/authors.ts; defaults to DEFAULT_AUTHOR_SLUG. */
  author?: string;
  keywords: Record<Locale, string[]>;
  content: Record<Locale, Block[]>;
  faqs: { question: Bilingual; answer: Bilingual }[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "wedding-invitation-wording",
    publishedAt: "2026-11-30",
    updatedAt: "2026-11-30",
    title: {
      zh: "喜帖文字怎麼寫？中英文喜帖措辭範本與注意事項",
      en: "Wedding Invitation Wording: Examples for Every Style (Chinese & English)",
    },
    description: {
      zh: "喜帖內容要寫什麼？整理傳統、現代、輕鬆三種風格的中文喜帖範本，以及英文喜帖措辭、RSVP、服裝要求與「不帶小孩」等敏感資訊的寫法。",
      en: "What to write on a wedding invitation: formal, modern and relaxed wording examples, plus how to phrase RSVPs, dress codes, adults-only weddings and gifts politely.",
    },
    keyTakeaways: {
      zh: [
        "喜帖必備資訊：新人姓名、主婚人（通常是雙方家長）、日期與時間、場地地址、RSVP 方式與截止日。",
        "傳統中文喜帖以家長名義邀請，常用「謹訂於」「敬備喜筵」「恭請 闔第光臨」等用語。",
        "現代喜帖可以用新人的口吻撰寫，語氣自然溫暖，但資訊仍要完整清楚。",
        "不帶小孩、服裝要求、禮金等敏感資訊，用正面、簡短的語句說明，放在喜帖的補充區塊即可。",
      ],
      en: [
        "Every invitation needs: who's hosting, the couple's names, date and time, venue and address, and how and when to RSVP.",
        "Formal wording is written in the third person by the hosts (often parents): “request the pleasure of your company”.",
        "Modern wording is written by the couple in their own voice - warm and natural, but still complete.",
        "Keep sensitive details (adults-only, dress code, gifts) short, positive and separate from the main invitation text.",
      ],
    },
    readingMinutes: { zh: 6, en: 6 },
    keywords: {
      zh: ["喜帖 文字", "喜帖 範本", "喜帖內容", "喜帖 用語", "英文喜帖 範本"],
      en: ["wedding invitation wording", "wedding invitation wording examples", "formal wedding invitation wording UK", "adults only wedding wording"],
    },
    content: {
      zh: [
        { type: "p", text: "設計選好了，接下來最讓人卡關的往往是「喜帖到底要寫什麼」。寫得太制式顯得冷淡，太隨性又怕長輩覺得不夠莊重。這篇整理了喜帖必備資訊、三種風格的範本，以及敏感資訊的得體寫法，直接套用就能完成。" },
        { type: "h2", text: "喜帖一定要寫的 6 項資訊" },
        {
          type: "ol",
          items: [
            "主婚人：傳統上是雙方家長，也可以是新人自己。",
            "新人姓名：中文喜帖常寫全名，並標示「長子」「次女」等排行。",
            "日期與時間：建議寫出星期幾；長輩較多時可加註農曆日期。",
            "場地名稱與完整地址：包含廳名與樓層。",
            "流程時間：例如「17:30 入席、18:00 證婚、18:30 開席」。",
            "RSVP 方式與截止日：請賓客在某日前回覆。",
          ],
        },
        { type: "h2", text: "範本一：傳統正式（以家長名義）" },
        { type: "p", text: "適合長輩較多、重視禮數的婚宴。由雙方家長具名邀請，用語典雅：" },
        { type: "tip", text: "謹訂於 2027 年 5 月 22 日（星期六）為長子 王大明 與 陳小美 小姐 舉行結婚典禮，敬備喜筵，恭請 闔第光臨。席設：XX 酒店 3 樓宴會廳。時間：下午 5 時 30 分恭候，6 時 30 分入席。王志強、林美華 敬邀" },
        { type: "p", text: "常見用語說明：「謹訂於」表示鄭重訂下日期；「敬備喜筵」是準備了喜宴；「恭請 闔第光臨」是邀請全家一同出席（只邀請本人時可寫「恭請 台光」）。" },
        { type: "h2", text: "範本二：現代溫馨（以新人名義）" },
        { type: "p", text: "越來越多新人選擇用自己的口吻寫喜帖，語氣親切，特別適合電子喜帖：" },
        { type: "tip", text: "我們要結婚了！誠摯邀請你在 2027 年 5 月 22 日（六）來到 XX 酒店，見證我們最重要的一天，和我們一起舉杯慶祝。請在 4 月 10 日前點選下方回覆是否出席。—— 大明 & 小美" },
        { type: "h2", text: "範本三：輕鬆小型（親友派對、戶外婚禮）" },
        { type: "tip", text: "沒有繁文縟節，只有好吃的、好喝的，和最重要的你們。5 月 22 日下午三點，我們在 XX 花園等你！穿得舒服就好～" },
        { type: "h2", text: "敏感資訊怎麼寫才得體？" },
        { type: "h3", text: "不帶小孩的婚禮" },
        { type: "p", text: "避免寫「謝絕孩童」這類生硬的字眼，可以改成：「為了讓各位大朋友能盡情放鬆享受，當天婚宴僅邀請成人賓客，謝謝大家的體諒。」也可以只在 RSVP 表單寫明可出席的人數，同時私下跟有小孩的親友說明。" },
        { type: "h3", text: "攜伴" },
        { type: "p", text: "如果歡迎攜伴，直接寫「歡迎攜伴出席」；如果沒有，就在邀請訊息中寫出受邀者的名字，讓對方清楚知道邀請的是誰。" },
        { type: "h3", text: "服裝要求" },
        { type: "p", text: "簡短說明即可，例如「服裝建議：正式服裝」「當天為草地場地，建議避免細跟鞋」。有主題色的話，也可以寫「歡迎穿著大地色系」。" },
        { type: "h3", text: "禮金與禮物" },
        { type: "p", text: "華人婚禮的禮金習俗大家都了解，喜帖上通常不需要特別提。如果想婉拒禮金或改為捐款，可以寫：「您的祝福就是最好的禮物」。" },
        { type: "h2", text: "電子喜帖的文字小技巧" },
        {
          type: "ul",
          items: [
            "手機螢幕較小，每段控制在 2 到 3 行，把重要資訊放前面。",
            "日期、時間、地址等資訊用獨立區塊呈現，不要藏在長句子裡。",
            "傳連結時另外附上一句個人化的問候，比單純轉貼更有誠意。",
            "有英文賓客時，可以做成中英雙語喜帖，讓每位賓客都看得懂。",
          ],
        },
        { type: "p", text: "在 The Vow Page 摯頁，新人姓名、雙方家長、流程時間、場地都有獨立欄位，填好就會自動排版；也可以開啟雙語模式，同時提供中文與英文內容。" },
      ],
      en: [
        { type: "p", text: "Once you've chosen a design, the words can be the hardest part. Too stiff and it feels cold; too casual and older relatives may raise an eyebrow. Here's what every invitation needs, wording examples in three styles, and how to phrase the delicate bits." },
        { type: "h2", text: "What to include on a wedding invitation" },
        {
          type: "ol",
          items: [
            "The hosts - traditionally the bride's parents in the UK, but increasingly both families or the couple themselves.",
            "The couple's names.",
            "The date and time, including the day of the week.",
            "The venue name and full address.",
            "Timings for the day if useful (ceremony, drinks, dinner).",
            "How and by when to RSVP.",
          ],
        },
        { type: "h2", text: "Formal wording (hosted by parents)" },
        { type: "tip", text: "Mr and Mrs David Smith request the pleasure of your company at the marriage of their daughter Emily to Mr James Wong, on Saturday 22nd May 2027 at 2pm, at St Mary's Church, Oxford, and afterwards at The Grange. RSVP by 10th April 2027." },
        { type: "p", text: "Traditional etiquette says “the honour of your presence” for a religious ceremony and “the pleasure of your company” for a civil ceremony or reception. When both families host: “Mr and Mrs David Smith and Mr and Mrs Kevin Wong request the pleasure of your company at the marriage of Emily and James…”" },
        { type: "h2", text: "Modern wording (hosted by the couple)" },
        { type: "tip", text: "Together with their families, Emily Smith and James Wong invite you to celebrate their wedding on Saturday 22nd May 2027 at 2pm, The Grange, Oxford. Please let us know if you can join us by 10th April." },
        { type: "h2", text: "Relaxed wording (small or informal weddings)" },
        { type: "tip", text: "We're getting married! Come and eat, drink and dance with us on 22nd May 2027 from 3pm at The Grange, Oxford. Dress comfortably - there'll be grass! Let us know you're coming by 10th April. Emily & James x" },
        { type: "h2", text: "How to word the tricky details" },
        { type: "h3", text: "Adults-only weddings" },
        { type: "p", text: "Keep it warm and brief: “We love your little ones, but we've chosen to make our celebration adults-only so everyone can relax and enjoy the evening.” Addressing the invitation by name makes it clear who's invited, and a quiet word with parents in advance helps." },
        { type: "h3", text: "Plus-ones" },
        { type: "p", text: "If guests can bring someone, say so: “You're welcome to bring a guest.” If not, name exactly who the invitation is for." },
        { type: "h3", text: "Dress code" },
        { type: "p", text: "One line is enough: “Black tie”, “Smart / cocktail attire” or “Garden venue - flat shoes recommended”." },
        { type: "h3", text: "Gifts" },
        { type: "p", text: "UK etiquette traditionally keeps gift details off the invitation itself. Put registry or honeymoon-fund information in a separate section, or simply: “Your presence is the only gift we need.”" },
        { type: "h2", text: "Writing for a digital invitation" },
        {
          type: "ul",
          items: [
            "Keep paragraphs to two or three lines - most guests will read on a phone.",
            "Give the date, time and address their own clear sections rather than burying them in a sentence.",
            "Send the link with a short personal message rather than a bare URL.",
            "If some guests read Chinese and others English, consider a bilingual invitation.",
          ],
        },
        { type: "p", text: "On The Vow Page, names, parents, timings and venue each have their own field and are laid out for you automatically, and bilingual mode lets you provide both Chinese and English text." },
      ],
    },
    faqs: [
      {
        question: { zh: "喜帖要用家長還是新人的名義發？", en: "Should the invitation come from the parents or the couple?" },
        answer: {
          zh: "傳統上以雙方家長名義邀請，適合長輩多、較正式的婚宴；現代婚禮也常以新人名義發出，兩種都得體，可以依家人習慣決定。",
          en: "Either is correct. Parents traditionally host formal weddings, but it's now very common for couples to invite guests themselves, often “together with their families”.",
        },
      },
      {
        question: { zh: "「恭請 闔第光臨」是什麼意思？", en: "What's the difference between “honour of your presence” and “pleasure of your company”?" },
        answer: {
          zh: "意思是邀請對方全家一同出席。如果只邀請本人，可以改寫「恭請 台光」。",
          en: "Traditionally, “the honour of your presence” is used for a religious ceremony and “the pleasure of your company” for a civil ceremony or a reception.",
        },
      },
      {
        question: { zh: "喜帖上可以寫不帶小孩嗎？", en: "How do I say adults-only on a wedding invitation politely?" },
        answer: {
          zh: "可以，用正面語氣簡短說明，例如「當天婚宴僅邀請成人賓客，謝謝大家的體諒」，並私下跟有小孩的親友溝通。",
          en: "Keep it short and positive, e.g. “we've chosen to make our celebration adults-only so everyone can relax”, address invitations by name, and speak to parents personally.",
        },
      },
    ],
  },
  {
    slug: "wedding-guest-list",
    publishedAt: "2026-11-30",
    updatedAt: "2026-11-30",
    title: {
      zh: "婚禮賓客名單怎麼列？5 步驟排出不吵架的邀請名單",
      en: "How to Write Your Wedding Guest List (Without Falling Out With Anyone)",
    },
    description: {
      zh: "婚禮要請多少人、誰該邀請？從預算與場地推算人數、分成 A/B 名單、處理攜伴與小孩，到跟雙方家長溝通，5 個步驟排出賓客名單。",
      en: "How many guests should you invite and who makes the cut? A five-step method: start from budget and venue, use A and B lists, decide on plus-ones and children, and agree it with both families.",
    },
    keyTakeaways: {
      zh: [
        "先決定預算與場地容納人數，再列名單——人數是由預算決定，不是由名單決定。",
        "把名單分成 A 名單（一定要請）與 B 名單（有空位再請）。",
        "攜伴、小孩、同事的原則要一次訂好，並一致套用在所有人身上。",
        "雙方家長的名額建議事先講好比例，可以減少很多摩擦。",
        "預估實際出席率約八到九成，但仍要以 RSVP 回覆為準。",
      ],
      en: [
        "Set your budget and venue capacity first - your numbers should come from the budget, not the other way round.",
        "Split names into an A list (must invite) and a B list (invite if space allows).",
        "Decide your rules on plus-ones, children and colleagues once, then apply them to everyone.",
        "Agree each family's allocation up front to avoid friction later.",
        "Many couples plan on roughly 80-90% of invited guests attending - but always confirm with RSVPs.",
      ],
    },
    readingMinutes: { zh: 5, en: 5 },
    keywords: {
      zh: ["婚禮 賓客名單", "婚禮 邀請 名單", "婚禮 要請多少人", "喜帖 名單", "婚宴 人數"],
      en: ["wedding guest list", "how to make a wedding guest list", "wedding A list B list", "how many guests to invite to a wedding"],
    },
    content: {
      zh: [
        { type: "p", text: "賓客名單大概是婚禮籌備中最容易引發家庭討論的項目：爸媽想請老朋友、另一半想請大學社團，預算卻只夠開二十桌。以下 5 個步驟，幫你有條理地排出一份大家都能接受的名單。" },
        { type: "h2", text: "步驟 1：先訂預算與場地人數上限" },
        { type: "p", text: "很多新人會先列名單再找場地，結果發現人數遠超預算。比較好的順序是：先決定總預算，算出每位賓客的大約成本（餐點、飲料、座位、喜帖、小物），再推算可以邀請的人數上限，並跟場地容納量對照。" },
        { type: "tip", text: "簡單公式：可邀請人數 ≈ 婚宴預算 ÷ 每位賓客成本。華人婚宴也可以用「桌數 × 每桌人數」來估算。" },
        { type: "h2", text: "步驟 2：先列出所有想請的人" },
        { type: "p", text: "新人雙方與家長各自列一份完整名單，先不要刪減。建議直接用表格或線上賓客名單整理，欄位包括：姓名、關係、所屬（男方／女方／共同）、是否攜伴、是否帶小孩、聯絡方式。" },
        { type: "h2", text: "步驟 3：分成 A 名單與 B 名單" },
        {
          type: "table",
          head: ["分類", "包含誰", "什麼時候邀請"],
          rows: [
            ["A 名單", "直系親屬、雙方家長堅持要請的長輩、最親近的朋友", "第一批發出喜帖"],
            ["B 名單", "較少聯絡的朋友、同事、遠房親戚", "A 名單有人婉拒後，依序補發"],
          ],
        },
        { type: "p", text: "B 名單的喜帖要在合理時間內發出，最晚建議在婚禮前 6 週左右，避免讓人感覺是「補位」。" },
        { type: "h2", text: "步驟 4：訂好一致的邀請原則" },
        { type: "p", text: "最容易得罪人的不是沒被邀請，而是「為什麼他可以、我不行」。以下原則建議一次決定，所有人都一樣適用：" },
        {
          type: "ul",
          items: [
            "攜伴：只限已婚或有固定伴侶的賓客？還是所有人都可以？",
            "小孩：全面歡迎、只限親戚的小孩，或是成人婚禮？",
            "同事：只請同部門、主管，還是都不請？",
            "一年以上沒聯絡的朋友：是否列入？",
          ],
        },
        { type: "h2", text: "步驟 5：和雙方家長溝通名額" },
        { type: "p", text: "如果雙方家長有出資，或有很多想邀請的親友，建議一開始就講好名額比例，例如「男方 40%、女方 40%、新人朋友 20%」。名額內由各自決定，可以大幅減少來回協調。" },
        { type: "h2", text: "名單確定後：發帖與追蹤 RSVP" },
        { type: "p", text: "名單定案後，就可以依照時間表發出喜帖並開始收 RSVP。使用電子喜帖時，可以把賓客名單建立在後台，系統會把收到的回覆對應到名單上的賓客，一眼就能看出誰已回覆、誰還沒回覆，B 名單要不要補發也更好判斷。" },
        { type: "p", text: "The Vow Page 摯頁內建賓客名單與 RSVP 管理，回覆資料也可以匯出成 CSV，方便排座位或交給婚宴場地。" },
      ],
      en: [
        { type: "p", text: "The guest list is where wedding planning gets political: parents want their friends, your partner wants their whole five-a-side team, and the budget covers 80 people. These five steps help you build a list everyone can live with." },
        { type: "h2", text: "Step 1: Set the budget and venue capacity first" },
        { type: "p", text: "Many couples write a list, then find it's far bigger than the budget allows. Start the other way round: decide your total budget, estimate the cost per guest (food, drink, seating, stationery, favours), then work out the maximum number of guests and check it against venue capacity." },
        { type: "tip", text: "Quick formula: maximum guests ≈ reception budget ÷ cost per head." },
        { type: "h2", text: "Step 2: Brain-dump everyone" },
        { type: "p", text: "Each of you, and each set of parents, writes a full list without cutting anyone yet. Use a spreadsheet or an online guest list with columns for name, relationship, side, plus-one, children and contact details." },
        { type: "h2", text: "Step 3: Split it into an A list and a B list" },
        {
          type: "table",
          head: ["List", "Who's on it", "When to invite"],
          rows: [
            ["A list", "Immediate family, the relatives your parents insist on, closest friends", "First round of invitations"],
            ["B list", "Wider friends, colleagues, distant relatives", "As A-list guests decline, in order"],
          ],
        },
        { type: "p", text: "Send B-list invitations within a sensible window - ideally no later than about six weeks before the day - so no one feels like a last-minute filler." },
        { type: "h2", text: "Step 4: Set consistent rules" },
        { type: "p", text: "Guests rarely mind a clear rule; they mind feeling singled out. Decide these once and apply them to everyone:" },
        {
          type: "ul",
          items: [
            "Plus-ones: everyone, only established couples, or no one?",
            "Children: all welcome, family only, or adults-only?",
            "Colleagues: your immediate team, managers, or none?",
            "Friends you haven't spoken to in over a year: in or out?",
          ],
        },
        { type: "h2", text: "Step 5: Agree allocations with both families" },
        { type: "p", text: "If parents are contributing or have long lists of their own, agree a split early - for example 40% each family and 20% the couple's friends - and let each side choose within their allocation." },
        { type: "h2", text: "After the list: send invitations and track RSVPs" },
        { type: "p", text: "Once the list is final, send invitations on your timeline and start collecting RSVPs. With a digital invitation, you can build your guest list in the dashboard and replies are matched to guests on it, so you can see at a glance who's replied - and whether there's room to invite from your B list." },
        { type: "p", text: "The Vow Page includes a guest list and RSVP tracking, and replies can be exported as a CSV for your seating plan or venue." },
      ],
    },
    faqs: [
      {
        question: { zh: "婚禮通常會有幾成賓客實際出席？", en: "What percentage of invited guests usually attend a wedding?" },
        answer: {
          zh: "常見的估算約為八到九成，但會因婚禮地點、季節與海外賓客比例而不同，最終仍應以 RSVP 回覆為準。",
          en: "A common planning estimate is around 80-90%, but it varies with location, season and how many guests need to travel, so always plan on confirmed RSVPs.",
        },
      },
      {
        question: { zh: "B 名單的喜帖什麼時候發？", en: "When should I send B-list invitations?" },
        answer: {
          zh: "在 A 名單有人婉拒後依序補發，建議最晚在婚禮前 6 週左右，讓賓客有充分時間安排。",
          en: "As A-list guests decline, and ideally no later than about six weeks before the wedding so guests still have time to plan.",
        },
      },
      {
        question: { zh: "一定要讓所有賓客攜伴嗎？", en: "Do I have to give every guest a plus-one?" },
        answer: {
          zh: "不一定。重點是訂一個清楚的原則並一致套用，例如只開放已婚或有固定伴侶的賓客攜伴。",
          en: "No. What matters is a clear rule applied consistently - for example, plus-ones only for guests who are married or in established relationships.",
        },
      },
    ],
  },
  {
    slug: "bilingual-wedding-invitations",
    publishedAt: "2026-11-30",
    updatedAt: "2026-11-30",
    title: {
      zh: "中英雙語喜帖怎麼做？跨國婚禮與海外華人新人的完整指南",
      en: "Bilingual Wedding Invitations: A Guide for Chinese-English Weddings",
    },
    description: {
      zh: "家人看中文、朋友看英文，喜帖要怎麼兼顧？中英雙語喜帖的版面、姓名寫法、日期格式、家長稱謂與翻譯注意事項，一次整理。",
      en: "Family reads Chinese, friends read English - how do you write one invitation for both? Layout options, name order, date formats, parents' titles and translation tips for bilingual weddings.",
    },
    keyTakeaways: {
      zh: [
        "雙語喜帖有三種做法：同一頁中英並列、做兩份不同語言版本、或用電子喜帖依賓客語言自動切換。",
        "姓名要統一：中文名、英文名或護照拼音，三者對應清楚，避免賓客認不出是誰。",
        "日期與時間格式要符合各語言習慣，跨國賓客要特別標明時區。",
        "中文喜帖的家長稱謂與排行（長子、次女）在英文中通常不直譯，改用自然的英文寫法。",
        "請母語人士幫忙檢查翻譯，比機器翻譯更能避免尷尬錯誤。",
      ],
      en: [
        "There are three approaches: Chinese and English side by side, two separate versions, or a digital invitation that shows each guest their own language.",
        "Keep names consistent - Chinese name, English name and passport romanisation should clearly match.",
        "Use each language's own date and time conventions, and state the time zone for overseas guests.",
        "Chinese family titles (e.g. 長子, “eldest son”) are usually adapted rather than translated literally.",
        "Ask a native speaker to check both versions - machine translation often misses the tone.",
      ],
    },
    readingMinutes: { zh: 5, en: 5 },
    keywords: {
      zh: ["中英文喜帖", "雙語喜帖", "英文喜帖", "跨國婚禮 喜帖", "海外華人 婚禮"],
      en: ["bilingual wedding invitations", "Chinese English wedding invitation", "Chinese wedding invitation UK", "bilingual wedding invitation wording"],
    },
    content: {
      zh: [
        { type: "p", text: "在英國或海外生活的華人新人，經常遇到一個難題：爸媽和長輩習慣看中文，同事和外國朋友只看得懂英文；如果是跨國婚姻，兩邊家庭的語言更是完全不同。這時候，一份中英雙語喜帖就能讓每位賓客都感受到被重視。" },
        { type: "h2", text: "雙語喜帖的三種做法" },
        {
          type: "table",
          head: ["做法", "優點", "缺點"],
          rows: [
            ["同一頁中英並列", "一份搞定，雙方家人看到同一份內容", "版面擁擠，字數多時不易閱讀"],
            ["做兩份不同語言版本", "各自排版最舒適", "要分開寄送，容易發錯版本"],
            ["電子喜帖自動切換語言", "同一個連結，賓客自動看到自己的語言", "需要選擇有支援雙語的平台"],
          ],
        },
        { type: "p", text: "以 The Vow Page 摯頁為例，開啟「雙語喜帖」後，新人可以在每個欄位填寫中英文內容；賓客的瀏覽器設定為英文就會看到英文版，設定為中文則看到中文版，不需要另外分享不同連結。" },
        { type: "h2", text: "姓名怎麼寫？" },
        { type: "p", text: "海外華人常常有中文名、英文名與護照拼音三種名字。建議：" },
        {
          type: "ul",
          items: [
            "中文版使用中文全名，例如「王大明」。",
            "英文版使用朋友最熟悉的名字，例如「David Wong」，避免只寫拼音讓外國朋友認不出來。",
            "跨國婚禮中，外籍新人的中文版姓名可以用常用譯名，或直接保留英文。",
          ],
        },
        { type: "h2", text: "日期與時間格式" },
        { type: "p", text: "中文習慣「2027 年 5 月 22 日（星期六）」，英式英文習慣「Saturday 22nd May 2027」。數字格式如「05/06」在英國代表 6 月 5 日、在美國卻是 5 月 6 日，建議月份一律寫出英文單字，避免誤會。" },
        { type: "p", text: "如果有賓客要從香港、台灣或其他國家線上觀看儀式，記得標明婚禮所在地的時區，例如「英國時間 14:00」。電子喜帖可以讓賓客一鍵加入行事曆，會自動換算成他們當地的時間。" },
        { type: "h2", text: "家長稱謂與排行怎麼翻？" },
        { type: "p", text: "中文喜帖常寫「為長子 王大明 與 陳小美 小姐 舉行結婚典禮」，英文直譯會顯得很生硬。英文版建議改成自然的寫法，例如「Mr and Mrs Wong and Mr and Mrs Chan request the pleasure of your company at the marriage of their children David and Mei」，排行資訊通常省略即可。" },
        { type: "h2", text: "中式習俗要不要在英文版說明？" },
        { type: "p", text: "如果英文賓客對華人婚禮不熟悉，可以在英文版加一段簡短說明，例如茶禮（Tea ceremony）是什麼、婚宴通常有十道菜、紅包（Red envelopes）的意義等。這能幫助外國朋友更自在地參與，也是很貼心的安排。" },
        { type: "h2", text: "翻譯檢查清單" },
        {
          type: "ul",
          items: [
            "請雙語親友或母語人士檢查兩個版本，不要只依賴機器翻譯。",
            "確認兩個版本的日期、時間、地址完全一致。",
            "RSVP 截止日與服裝要求兩邊都要寫到。",
            "語氣保持一致：中文正式，英文也不要太隨便，反之亦然。",
          ],
        },
      ],
      en: [
        { type: "p", text: "For couples in the UK with Chinese-speaking families - or anyone marrying across two cultures - one language rarely fits everyone. Grandparents may read only Chinese, while colleagues and friends read only English. A bilingual wedding invitation makes every guest feel considered." },
        { type: "h2", text: "Three ways to make a bilingual invitation" },
        {
          type: "table",
          head: ["Approach", "Pros", "Cons"],
          rows: [
            ["Both languages side by side", "One invitation; both families see the same thing", "Can feel crowded, especially with lots of text"],
            ["Two separate versions", "Each language gets a clean layout", "Two things to send - easy to mix up who gets which"],
            ["Digital invitation that switches language", "One link; each guest sees their own language", "Needs a platform that supports bilingual content"],
          ],
        },
        { type: "p", text: "On The Vow Page, turning on bilingual mode lets you fill in Chinese and English for each field. Guests whose browser is set to English see the English version, and those set to Chinese see the Chinese version - no need to share separate links." },
        { type: "h2", text: "Getting names right" },
        { type: "p", text: "Many couples have a Chinese name, an English name and a passport romanisation. As a rule:" },
        {
          type: "ul",
          items: [
            "Use the full Chinese name in the Chinese version, e.g. 王大明.",
            "Use the name friends actually know in the English version, e.g. David Wong - not just a romanisation they won't recognise.",
            "For a non-Chinese partner, use their usual Chinese name if they have one, or keep their English name in both versions.",
          ],
        },
        { type: "h2", text: "Dates, times and time zones" },
        { type: "p", text: "Chinese convention is 2027年5月22日（星期六）; British English is “Saturday 22nd May 2027”. Avoid numeric dates like 05/06, which means 5 June in the UK but 6 May in the US - spell the month out." },
        { type: "p", text: "If relatives in Hong Kong, Taiwan or elsewhere will watch a livestream, state the time zone (“14:00 UK time”). Guests can add a digital invitation to their calendar in one tap, which converts the time to their own time zone." },
        { type: "h2", text: "Translating family titles" },
        { type: "p", text: "Chinese invitations often say the wedding is “for our eldest son” (長子) and list parents formally. Translated literally, this reads oddly in English. Adapt it instead: “Mr and Mrs Wong and Mr and Mrs Chan request the pleasure of your company at the marriage of their children David and Mei.” Birth-order details are usually left out." },
        { type: "h2", text: "Explaining Chinese traditions to English-speaking guests" },
        { type: "p", text: "If some guests are new to Chinese weddings, add a short note to the English version: what a tea ceremony is, that the banquet may have many courses, and what red envelopes (紅包) mean. It helps everyone relax and join in." },
        { type: "h2", text: "Translation checklist" },
        {
          type: "ul",
          items: [
            "Have a bilingual friend or native speaker review both versions - don't rely on machine translation alone.",
            "Check the date, time and address match exactly in both languages.",
            "Include the RSVP deadline and dress code in both versions.",
            "Keep the tone consistent: if the Chinese is formal, the English shouldn't be overly casual, and vice versa.",
          ],
        },
      ],
    },
    faqs: [
      {
        question: { zh: "雙語喜帖需要分享兩個連結嗎？", en: "Do I need separate links for each language?" },
        answer: {
          zh: "在 The Vow Page 摯頁不需要。開啟雙語模式後，同一個連結會依賓客瀏覽器的語言設定，自動顯示中文或英文版本。",
          en: "Not on The Vow Page. With bilingual mode on, the same link automatically shows Chinese or English based on each guest's browser language.",
        },
      },
      {
        question: { zh: "英文喜帖要寫護照上的拼音名字嗎？", en: "Should I use passport names on an English invitation?" },
        answer: {
          zh: "不一定。建議使用朋友最熟悉的英文名字，讓賓客一看就知道是誰；正式文件才需要用護照名字。",
          en: "Not necessarily. Use the names guests actually know you by; passport names are only needed for legal paperwork.",
        },
      },
      {
        question: { zh: "跨國婚禮的喜帖要用哪個國家的時間？", en: "Which time zone should a cross-border wedding invitation use?" },
        answer: {
          zh: "以婚禮舉辦地的當地時間為準，並清楚標示，例如「英國時間 14:00」。賓客把婚禮加入行事曆時，會自動換算成當地時間。",
          en: "Always the local time where the wedding takes place, clearly labelled (e.g. “14:00 UK time”). When guests add it to their calendar, it converts to their own time zone.",
        },
      },
    ],
  },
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
