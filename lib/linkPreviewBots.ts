// Link-preview/share bots that fetch a /w/[slug] page to build the
// og:image/title/description card the couple sees when *they* paste their
// own link somewhere - unlike a real search-engine crawler, these don't
// index anything on their own. Shared between app/robots.ts (which
// allowlists these specific user agents past the general /w/ disallow) and
// app/(app)/w/[slug]/page.tsx's generateMetadata (which needs to recognize
// them to pick the right OG language - see isLinkPreviewBot below).
export const LINK_PREVIEW_BOT_USER_AGENTS = [
  "facebookexternalhit",
  "Facebot",
  "Twitterbot",
  "LinkedInBot",
  "Slackbot",
  "Slackbot-LinkExpanding",
  "WhatsApp",
  "TelegramBot",
  "Discordbot",
  "redditbot",
  "Pinterestbot",
  "Applebot",
  "SkypeUriPreview",
];

/** Case-insensitive substring match against the request's User-Agent -
 * these bots send fairly stable, documented UA strings (unlike browsers'
 * sprawling UA format), so a substring check is reliable enough here. */
export function isLinkPreviewBot(userAgent: string | null): boolean {
  if (!userAgent) return false;
  const lower = userAgent.toLowerCase();
  return LINK_PREVIEW_BOT_USER_AGENTS.some((bot) => lower.includes(bot.toLowerCase()));
}
