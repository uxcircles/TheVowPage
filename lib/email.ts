import { Resend } from "resend";

// Lazily constructed so builds/tests that never actually send an email
// don't need RESEND_API_KEY set.
let client: Resend | null = null;

function getResend(): Resend {
  if (!client) client = new Resend(process.env.RESEND_API_KEY!);
  return client;
}

const FROM = "The Vow Page 摯頁 <noreply@thevowpage.com>";

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  return getResend().emails.send({ from: FROM, to, subject, html });
}
