export type MailConfig = {
  brevoApiKey?: string;
  resendApiKey?: string;
  from?: string;
};

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderBrandedEmail(opts: {
  eyebrow?: string;
  subject: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  siteUrl?: string;
  unsubscribeUrl?: string;
}): string {
  const site = (opts.siteUrl || "http://localhost:5173").replace(/\/$/, "");
  const ctaUrl = opts.ctaUrl || site;
  const ctaLabel = opts.ctaLabel || "Visit Dhanoa Welfare →";
  const eyebrow = opts.eyebrow || "Society Dispatch";
  const paragraphs = opts.body
    .trim()
    .split(/\n{2,}/)
    .filter(Boolean)
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#1f3d33;">${escapeHtml(
          p.trim(),
        ).replaceAll("\n", "<br/>")}</p>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(opts.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f5ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#173c33;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f5ef;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px;width:100%;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #d5ddd2;">
          <tr>
            <td style="background:#103d33;padding:28px 32px;color:#ffffff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(252,228,182,0.16);border:1px solid rgba(252,228,182,0.45);font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#fce4b6;font-weight:700;">${escapeHtml(eyebrow)}</span>
                    <div style="font-size:24px;font-weight:700;letter-spacing:-0.02em;line-height:1.25;margin-top:12px;">Mata Amar Kaur Charitable Society (Regd.)</div>
                    <div style="font-size:13px;color:#c9ded5;margin-top:4px;">Based in Dhanoa, Punjab · Serving Communities Across All of India</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 32px 18px;">
              <h1 style="margin:0 0 16px;font-size:26px;line-height:1.22;letter-spacing:-0.025em;color:#103d33;">${escapeHtml(opts.subject)}</h1>
              ${paragraphs}
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 10px;">
                <tr>
                  <td style="background:#124938;border-radius:10px;">
                    <a href="${escapeHtml(ctaUrl)}" target="_blank" rel="noopener" style="display:inline-block;padding:14px 24px;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;">${escapeHtml(ctaLabel)}</a>
                  </td>
                </tr>
              </table>
              <div style="font-size:12px;color:#5a746a;margin-top:8px;">Or open directly: <a href="${escapeHtml(ctaUrl)}" style="color:#124938;text-decoration:underline;word-break:break-all;">${escapeHtml(ctaUrl)}</a></div>
            </td>
          </tr>

          <tr>
            <td style="padding:8px 32px 24px;">
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#416257;margin-bottom:12px;">Active Community Programmes</div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="49%" valign="top" style="background:#f8faf6;border:1px solid #e2e9e0;border-radius:12px;padding:14px 16px;">
                    <div style="font-size:14px;font-weight:700;color:#103d33;margin-bottom:4px;">Rural School Funding</div>
                    <div style="font-size:13px;line-height:1.5;color:#466057;">Upgrading village classrooms with desks, benches, fans, and essential learning supplies.</div>
                  </td>
                  <td width="2%"></td>
                  <td width="49%" valign="top" style="background:#f8faf6;border:1px solid #e2e9e0;border-radius:12px;padding:14px 16px;">
                    <div style="font-size:14px;font-weight:700;color:#103d33;margin-bottom:4px;">Student Assistance</div>
                    <div style="font-size:13px;line-height:1.5;color:#466057;">Supporting deserving students with textbooks, uniforms, school bags, and exam fee relief.</div>
                  </td>
                </tr>
                <tr><td colspan="3" height="10"></td></tr>
                <tr>
                  <td width="49%" valign="top" style="background:#f8faf6;border:1px solid #e2e9e0;border-radius:12px;padding:14px 16px;">
                    <div style="font-size:14px;font-weight:700;color:#103d33;margin-bottom:4px;">Tree Planting Drives</div>
                    <div style="font-size:13px;line-height:1.5;color:#466057;">Planting and watering native saplings along village roads, schools, and community spaces.</div>
                  </td>
                  <td width="2%"></td>
                  <td width="49%" valign="top" style="background:#f8faf6;border:1px solid #e2e9e0;border-radius:12px;padding:14px 16px;">
                    <div style="font-size:14px;font-weight:700;color:#103d33;margin-bottom:4px;">Household Family Relief</div>
                    <div style="font-size:13px;line-height:1.5;color:#466057;">Delivering monthly ration kits, medical help, and urgent seasonal aid to vulnerable households.</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fce4b6;border-radius:14px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#5c3400;margin-bottom:6px;">Transparent Grassroots Impact</div>
                    <div style="font-size:14px;line-height:1.6;color:#2c1d07;">Every field activity, school distribution, and community contribution is documented in our public dispatches and verified register.</div>
                    <div style="margin-top:12px;">
                      <a href="${escapeHtml(site)}/giving" style="display:inline-block;font-size:13px;font-weight:700;color:#103d33;text-decoration:underline;margin-right:16px;">Support a Programme →</a>
                      <a href="${escapeHtml(site)}/news" style="display:inline-block;font-size:13px;font-weight:700;color:#103d33;text-decoration:underline;">Read Field Reports →</a>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="background:#f8faf6;border-top:1px solid #e7ece5;padding:20px 32px;font-size:12px;line-height:1.65;color:#466057;">
              <div style="font-weight:700;color:#103d33;">Mata Amar Kaur Charitable Society · Dhanoa, Punjab, India</div>
              <div>You are receiving this message because you subscribed to updates on our website.</div>
              <div style="margin-top:6px;">
                <a href="${escapeHtml(site)}" style="color:#124938;text-decoration:underline;">Home</a> ·
                <a href="${escapeHtml(site)}/work" style="color:#124938;text-decoration:underline;">Our Work</a> ·
                <a href="${escapeHtml(site)}/news" style="color:#124938;text-decoration:underline;">News</a> ·
                <a href="${escapeHtml(site)}/giving" style="color:#124938;text-decoration:underline;">Donate</a>
                ${
                  opts.unsubscribeUrl
                    ? ` · <a href="${escapeHtml(opts.unsubscribeUrl)}" style="color:#466057;text-decoration:underline;">Unsubscribe</a>`
                    : ""
                }
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendEmail(
  cfg: MailConfig,
  msg: {
    to: string;
    subject: string;
    text: string;
    html?: string;
    idempotencyKey?: string;
  },
): Promise<{ ok: boolean; status: number; provider: "brevo" | "resend" }> {
  if (!cfg.from) {
    return { ok: false, status: 503, provider: "brevo" };
  }
  if (cfg.brevoApiKey) {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": cfg.brevoApiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Dhanoa Welfare Society", email: cfg.from },
        to: [{ email: msg.to }],
        subject: msg.subject,
        textContent: msg.text,
        ...(msg.html ? { htmlContent: msg.html } : {}),
      }),
    });
    return { ok: r.ok, status: r.status, provider: "brevo" };
  }
  if (cfg.resendApiKey) {
    const headers: Record<string, string> = {
      Authorization: "Bearer " + cfg.resendApiKey,
      "Content-Type": "application/json",
    };
    if (msg.idempotencyKey) {
      headers["Idempotency-Key"] = msg.idempotencyKey;
    }
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers,
      body: JSON.stringify({
        from: cfg.from,
        to: [msg.to],
        subject: msg.subject,
        text: msg.text,
        ...(msg.html ? { html: msg.html } : {}),
      }),
    });
    return { ok: r.ok, status: r.status, provider: "resend" };
  }
  return { ok: false, status: 503, provider: "brevo" };
}

export async function syncBrevoContact(
  brevoApiKey: string | undefined,
  email: string,
): Promise<boolean> {
  if (!brevoApiKey) return false;
  const r = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: {
      "api-key": brevoApiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      email,
      updateEnabled: true,
    }),
  });
  return r.ok;
}
