import { bank, claim, type Settings } from "../../server/bank.ts";
import { database, limited, bodyText, type Query } from "../../server/db.ts";
import {
  renderBrandedEmail,
  sendEmail,
  syncBrevoContact,
} from "../../server/email.ts";
type Env = Settings & {
  RELEASE_STAGE?: string;
  DATABASE_URL: string;
  SITE_URL?: string;
  BREVO_API_KEY?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
};
const reply = (message: string, status = 200, data = {}) =>
  Response.json(
    { message, ...data },
    { status, headers: { "Cache-Control": "no-store" } },
  );
const encode = (s: string) => new TextEncoder().encode(s);
export const onRequest: PagesFunction<Env> = async ({
  request,
  params,
  env,
}) => {
  if (
    ![
      "contact",
      "subscribe",
      "confirm",
      "unsubscribe",
      "visit",
      "transfer",
    ].includes(String(params.action))
  )
    return reply("Unknown endpoint.", 404);
  if (request.method !== "POST") return reply("POST required.", 405);
  if (!env.DATABASE_URL) return reply("Service unavailable.", 503);
  return handle(
    request,
    String(params.action),
    env,
    database(env.DATABASE_URL),
  );
};
export async function handle(
  request: Request,
  a: string,
  env: Env,
  query: Query,
) {
  const origin = new URL(request.url).origin;
  const siteOrigin = (env.SITE_URL || "").replace(/\/$/, "");
  const allowedOrigins = new Set([origin, ...(siteOrigin ? [siteOrigin] : [])]);
  const reqOrigin = request.headers.get("Origin");
  const unavailable = () =>
    reply("This service is currently unavailable. Nothing was submitted.", 503);
  if (
    ![
      "contact",
      "subscribe",
      "confirm",
      "unsubscribe",
      "visit",
      "transfer",
    ].includes(a)
  )
    return reply("Unknown endpoint.", 404);
  if (request.method !== "POST") return reply("POST required.", 405);
  if (
    !reqOrigin ||
    !allowedOrigins.has(reqOrigin) ||
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
      "application/json"
  )
    return reply("Invalid request.", 403);
  if (Number(request.headers.get("content-length")) > 32768)
    return reply("Too large.", 413);
  try {
    const raw = await bodyText(request, 32768);
    if (raw === null) return reply("Too large.", 413);
    {
      const ip =
        request.headers.get("CF-Connecting-IP") ||
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "local";
      const bucket = await crypto.subtle.digest(
        "SHA-256",
        encode(a + ":" + ip),
      );
      if (
        await limited(
          query,
          Array.from(new Uint8Array(bucket)).join("-"),
          a === "visit" ? 180 : a === "transfer" ? 8 : 15,
        )
      )
        return reply("Too many attempts. Please wait ten minutes.", 429);
    }
    const b = JSON.parse(raw);
    if (!b || typeof b !== "object" || Array.isArray(b))
      return reply("Invalid request.", 400);
    if (a === "transfer") {
      if (
        !bank(env)?.form ||
        !["preview", "production"].includes(env.RELEASE_STAGE || "")
      )
        return unavailable();
      const args = claim(b);
      if (!args)
        return reply(
          "Check the transfer reference, amount, date and consent.",
          400,
        );
      await query("select public.report_transfer($1,$2,$3,$4,$5,$6,$7)", [
        env.RELEASE_STAGE,
        ...args,
      ]);
      return reply(
        "Reference submitted for review. Repeated references are counted once. This does not confirm receipt of funds.",
        202,
      );
    }
    const val = (key: string): string =>
      typeof b?.[key] === "string" ? b[key].trim() : "";
    if (a === "visit") {
      if (
        b.consent !== true ||
        !/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.test(
          val("visitor"),
        ) ||
        ![
          "Home",
          "School funding",
          "Student assistance",
          "Tree planting",
          "Family aid",
          "Donations",
          "Contact",
          "Blog",
          "News",
          "Other",
        ].includes(val("page"))
      )
        return reply("Invalid visit.", 400);
      await query(
        "insert into page_visits(day,visitor,page) values((now() at time zone 'Asia/Kolkata')::date,$1,$2) on conflict(day,visitor,page) do update set views=page_visits.views+1",
        [val("visitor"), val("page")],
      );
      return reply("Counted.");
    }
    const email = val("email").toLowerCase();
    if (a === "contact" || a === "subscribe") {
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 254 ||
        val("website")
      )
        return reply("Check your email address.", 400);
      if (a === "contact") {
        const name = val("name"),
          phone = val("phone").slice(0, 35),
          message = val("message");
        if (!name || name.length > 100 || !message || message.length > 3000)
          return reply("Please check your name and message.", 400);
        if (phone && !/^[+\d][\d\s().-]{4,33}$/.test(phone))
          return reply("Please check your phone number.", 400);
        await query(
          "insert into messages(name,email,phone,body) values($1,$2,$3,$4)",
          [name, email, phone || null, message],
        );
        return reply("Thank you. Your message has been saved for our team.");
      }
      if (
        (!env.BREVO_API_KEY && !env.RESEND_API_KEY) ||
        !env.MAIL_FROM ||
        env.SITE_URL !== origin
      )
        return unavailable();
      await query(
        "insert into readers(email,token) values($1,$2) on conflict(email) do nothing",
        [email, crypto.randomUUID()],
      );
      const [row] = await query(
        "select token,active from readers where email=$1",
        [email],
      );
      if (!row?.active) {
        let settings:
          | {
              auto_send_welcome: boolean;
              eyebrow: string;
              welcome_subject: string;
              welcome_body: string;
              cta_label: string;
              cta_url: string;
            }
          | undefined;
        try {
          const rows = await query(
            "select auto_send_welcome,eyebrow,welcome_subject,welcome_body,cta_label,cta_url from newsletter_settings where singleton=true",
          );
          settings = rows[0] as typeof settings;
        } catch {
          // Table may be absent in minimal unit-test fixtures
        }
        const confirmUrl = origin + "/confirm?token=" + row?.token;
        const unsubUrl = origin + "/unsubscribe?token=" + row?.token;
        const subject =
          settings?.auto_send_welcome && settings.welcome_subject
            ? settings.welcome_subject
            : "Confirm your Dhanoa newsletter subscription";
        const body =
          settings?.auto_send_welcome && settings.welcome_body
            ? settings.welcome_body
            : "Open the confirmation link below to confirm your subscription to Mata Amar Kaur Charitable Society updates.";
        const delivery = await sendEmail(
          {
            brevoApiKey: env.BREVO_API_KEY,
            resendApiKey: env.RESEND_API_KEY,
            from: env.MAIL_FROM,
          },
          {
            to: email,
            subject,
            text:
              body +
              "\n\nConfirm: " +
              confirmUrl +
              "\nUnsubscribe: " +
              unsubUrl +
              "\nIf you did not request this, ignore this message.",
            html: renderBrandedEmail({
              eyebrow: settings?.eyebrow || "Welcome to Dhanoa Welfare",
              subject,
              body,
              ctaLabel: settings?.cta_label || "Confirm & Visit Website →",
              ctaUrl: settings?.cta_url?.trim() || confirmUrl,
              siteUrl: origin,
              unsubscribeUrl: unsubUrl,
            }),
            idempotencyKey: "confirm-" + row?.token,
          },
        );
        if (!delivery.ok)
          return reply(
            "Confirmation email could not be sent. Try again later.",
            502,
          );
      }
      return reply(
        "If you’re new here, check your inbox for a confirmation link.",
      );
    }
    if (a === "confirm" || a === "unsubscribe") {
      const token = val("token");
      if (!/^[a-f0-9-]{36}$/.test(token)) return reply("Invalid link.", 400);
      const result = await query(
        a === "confirm"
          ? "update readers set active=1 where token=$1 returning id,email"
          : "delete from readers where token=$1 returning id",
        [token],
      );
      if (a === "confirm" && result.length && env.BREVO_API_KEY) {
        await syncBrevoContact(env.BREVO_API_KEY, result[0].email).catch(
          () => false,
        );
      }
      return result.length
        ? reply(
            a === "confirm"
              ? "Subscription confirmed."
              : "You have been unsubscribed.",
          )
        : reply("This link is no longer valid.", 404);
    }
    return reply("Unknown endpoint.", 404);
  } catch (e) {
    return e instanceof SyntaxError
      ? reply("Invalid data.", 400)
      : reply("Service unavailable. Please try again later.", 503);
  }
}
