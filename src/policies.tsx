import { href, offline, society } from "./data";
import { usePreferences } from "./arrival";
const content: Record<string, string[][]> = {
  terms: [
    [
      "Who operates this site",
      society +
        " operates in Dhanoa, Punjab, India. These terms cover browsing, enquiries, newsletter subscriptions and voluntary donations.",
    ],
    [
      "Using the website",
      "Use the site lawfully. Do not impersonate others, send spam, submit false transfer claims or try to access private information. Only submit information you have permission to share.",
    ],
    [
      "Information and visits",
      "Programme images are illustrative. Please confirm individual funding decisions and arrangements directly with the trust. The map shows a village search. Confirm the venue, dates and availability with the society before travelling.",
    ],
    [
      "Donations",
      "Use only the bank details published on the donation page. Transfers take place through your own bank. A donation does not purchase goods or membership. No tax benefit is promised.",
    ],
    [
      "Confirmation",
      "Only a matched credit can be verified. Keep your bank record. Contact the society if a report was incorrect.",
    ],
    [
      "Content and permissions",
      "You may share links to public pages. Ask the relevant rights holder before reproducing text, photographs or branding beyond uses permitted by law. Do not imply the society endorses you.",
    ],
    [
      "Third parties and availability",
      "External services have their own terms and privacy practices. We cannot guarantee uninterrupted access. These terms do not limit any rights or remedies that cannot lawfully be excluded.",
    ],
    [
      "Changes and questions",
      "Indian law governs these terms, subject to applicable mandatory protections. We will date material revisions here. Contact the society with questions or complaints.",
    ],
  ],
  "transfer-help": [
    [
      "A missing confirmation",
      "Keep the transfer date, amount and reference. Ask the society to check its statement before making another transfer.",
    ],
    [
      "An incorrect transfer",
      "Contact your own bank and the society promptly. Do not send account credentials or screenshots. The website cannot reverse a transfer.",
    ],
    [
      "Correcting a report",
      "Use the donation contact to request a correction. A report is never evidence that funds were received.",
    ],
  ],
  privacy: [
    [
      "Optional visitor statistics",
      "If you opt in, we count views by day and page category using a random browser ID that rotates after 30 days. Your choice is saved locally until changed in Cookie settings. We do not attach your name, transfer reference or query strings. Previous counts remain after withdrawal. We keep daily records for up to 90 days under our retention procedure.",
    ],
    [
      "Who handles your information",
      society +
        " in Dhanoa, Punjab handles enquiries and newsletter requests. The offline copy does not submit forms or collect transfer references.",
    ],
    [
      "Enquiries",
      "On the connected site, your name, email, message and submission time are stored in Neon PostgreSQL so the society can review and respond. Do not include sensitive documents or financial credentials.",
    ],
    [
      "Newsletter",
      "If you request updates, we store your email, subscription status, a confirmation token and signup time. Resend delivers confirmation emails and newsletters. Confirm your email to join. Use the unsubscribe link in an issue to remove your subscription.",
    ],
    [
      "Donations",
      "If you submit a reference, the society stores the amount, transfer date, reference, programme preference and optional name and email. Authorised staff use them for bank reconciliation and receipts. Reports are private. The form does not accept screenshots.",
    ],
    [
      "Hosting and maps",
      "Cloudflare handles hosting and staff sign-in. We use a hash of the network address and action to limit repeated requests. We record staff publication changes and maintain content, subscription and transfer records in Neon PostgreSQL. Google Maps is optional. See the cookie policy for the controls and information shared when loading it.",
    ],
    [
      "Retention and requests",
      "Enquiry and transfer records remain in the database until removed by the society. Contact us to ask about access, correction, deletion or withdrawal of consent. We may need to verify your request and retain records for accounting, disputes or legal obligations.",
    ],
  ],
  cookies: [
    [
      "Essential storage",
      "On the hosted site, dhanoa_choice_v1 stores your selection for 180 days. In the offline copy, local storage holds the same preference with an expiry date. The optional welcome animation can be played from the footer. The site does not use advertising or analytics cookies.",
    ],
    [
      "Optional map",
      "Google Maps is off by default. Accepting optional cookies permits the map to load only after you request it. Google may receive your IP address and browser information and use its own cookies. External links open under the destination’s privacy policy.",
    ],
    [
      "Changing your mind",
      "You can change your choices below or in the footer. Turning maps off removes the embedded map. It cannot erase information already received by Google. Clear browser site data to remove stored preferences and third-party cookies.",
    ],
  ],
};
export function Policy({ id }: { id: string }) {
  const { settings } = usePreferences();
  return (
    <div className="policy">
      <div className="kicker">Website information</div>
      {offline && (
        <p className="notice">Offline copy. Forms are unavailable.</p>
      )}
      {content[id].map(([heading, body]) => (
        <article key={heading}>
          <h3>{heading}</h3>
          <p>{body}</p>
        </article>
      ))}
      {id === "cookies" && (
        <button className="pill dark" onClick={settings}>
          Cookie settings
        </button>
      )}
      <div className="legalLinks">
        <a href={href("contact")}>Contact the society</a>
        <a href={href("transfer-help")}>Transfer help</a>
        <a href={href("terms")}>Terms & conditions</a>
        <a href={href("privacy")}>Privacy</a>
        <a href={href("cookies")}>Cookie policy</a>
      </div>
    </div>
  );
}
