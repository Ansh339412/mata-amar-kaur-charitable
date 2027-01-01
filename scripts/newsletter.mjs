import { neon } from "@neondatabase/serverless";
// Run only from an operator's computer. No API tokens are bundled in the website.
import fs from "node:fs";
import { createHash } from "node:crypto";
import { renderBrandedEmail, sendEmail } from "../server/email.ts";
const { DATABASE_URL, SITE_URL, MAIL_FROM, BREVO_API_KEY, RESEND_API_KEY } =
  process.env;
const [file, flag] = process.argv.slice(2);
if (!file)
  throw Error("Provide a plain text file with the subject on the first line.");
const [subject, ...body] = fs.readFileSync(file, "utf8").trim().split(/\r?\n/);
if (!subject || !body.join("").trim())
  throw Error("Subject and message required.");
if (flag !== "--send") {
  console.log("Draft only. No email sent.\n", subject, "\n", body.join("\n"));
  process.exit(0);
}
if (
  ![DATABASE_URL, SITE_URL, MAIL_FROM].every(Boolean) ||
  (!BREVO_API_KEY && !RESEND_API_KEY) ||
  !SITE_URL.startsWith("https://")
)
  throw Error("Missing mail or Neon settings");
let sent = 0,
  last = 0;
for (;;) {
  const rows = await neon(DATABASE_URL).query(
    "SELECT id AS n,email,token FROM readers WHERE active=1 AND id>$1 ORDER BY id LIMIT 50",
    [last],
  );
  if (!rows.length) break;
  for (const row of rows) {
    const text =
      body.join("\n") +
      "\n\nMata Amar Kaur Charitable Society · Dhanoa, Punjab, India\nUnsubscribe: " +
      SITE_URL +
      "/unsubscribe?token=" +
      row.token;
    const key = createHash("sha256")
      .update(row.email + subject + text)
      .digest("hex");
    const delivery = await sendEmail(
      {
        brevoApiKey: BREVO_API_KEY,
        resendApiKey: RESEND_API_KEY,
        from: MAIL_FROM,
      },
      {
        to: row.email,
        subject,
        text,
        html: renderBrandedEmail({
          eyebrow: "Society Newsletter",
          subject,
          body: body.join("\n"),
          ctaLabel: "Visit Dhanoa Welfare →",
          ctaUrl: SITE_URL,
          siteUrl: SITE_URL,
          unsubscribeUrl: `${SITE_URL}/unsubscribe?token=${row.token}`,
        }),
        idempotencyKey: key,
      },
    );
    if (!delivery.ok)
      throw Error(
        "Delivery failed after " +
          sent +
          " messages via " +
          delivery.provider +
          " (status " +
          delivery.status +
          ").",
      );
    last = row.n;
    sent++;
    await new Promise((done) => setTimeout(done, 650));
  }
}
console.log("Messages accepted:", sent);
