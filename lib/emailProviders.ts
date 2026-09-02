// Maps a handful of common webmail domains to their inbox URL, so the
// "Confirm your email" screen (AuthModal.tsx, app/(app)/signup/page.tsx)
// can offer a one-tap "Open inbox" button instead of making someone
// switch apps themselves. Deliberately NOT a mailto: link - that opens a
// blank new-message compose window, not the inbox, which would be the
// wrong action entirely here. An unrecognised domain (a company's own
// mail server, a less common provider) gets no button rather than a
// guessed, likely-wrong link.
const EMAIL_PROVIDER_INBOX_URLS: Record<string, string> = {
  "gmail.com": "https://mail.google.com/mail/u/0/#inbox",
  "googlemail.com": "https://mail.google.com/mail/u/0/#inbox",
  "outlook.com": "https://outlook.live.com/mail/0/inbox",
  "hotmail.com": "https://outlook.live.com/mail/0/inbox",
  "live.com": "https://outlook.live.com/mail/0/inbox",
  "msn.com": "https://outlook.live.com/mail/0/inbox",
  "yahoo.com": "https://mail.yahoo.com/",
  "yahoo.co.uk": "https://mail.yahoo.com/",
  "icloud.com": "https://www.icloud.com/mail",
  "me.com": "https://www.icloud.com/mail",
  "mac.com": "https://www.icloud.com/mail",
};

export function getEmailInboxUrl(email: string): string | null {
  const domain = email.split("@")[1]?.toLowerCase().trim();
  if (!domain) return null;
  return EMAIL_PROVIDER_INBOX_URLS[domain] ?? null;
}
