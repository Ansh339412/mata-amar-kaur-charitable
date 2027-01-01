import { useState, useEffect, type FormEvent } from "react";
import { Copy, Landmark, ShieldCheck } from "lucide-react";
import { href, offline } from "./data";
import { purposes, type bank } from "../server/bank";
type Details = NonNullable<ReturnType<typeof bank>>;
const labels = {
  holder: "Account holder name",
  bank: "Bank name",
  number: "Account number",
  ifsc: "IFSC code",
  branch: "Branch name",
  instructions: "Approved transfer instructions",
  contact: "Donation contact details",
};
export function Giving() {
  const [info, set] = useState<Details | null>(),
    [error, fail] = useState(false),
    [version, reload] = useState(0),
    [copied, say] = useState("");
  useEffect(() => {
    if (offline) return;
    let active = true;
    fail(false);
    fetch("/api/bank", { cache: "no-store", signal: AbortSignal.timeout(9000) })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (active) set(data.details ?? null);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [version]);
  return (
    <section className="givingGrid">
      <div>
        <div className="kicker">Donating in INR</div>
        <h2>From your bank to the society.</h2>
        <ol className="transferSteps">
          <li>
            <b>Check the recipient</b>Match the account holder and branch with
            the information on this page. Stop if the name shown by your bank
            differs.
          </li>
          <li>
            <b>Transfer through your own bank</b>Use your bank’s app or visit
            your branch. Keep the reference, date and amount. Check any charges
            with your bank.
          </li>
          <li>
            <b>Wait for a statement check</b>A reference or screenshot alone
            cannot confirm a donation. Staff must find the credit in the
            society’s bank records before issuing a receipt.
          </li>
        </ol>
        <p className="safeNote">
          <ShieldCheck aria-hidden />
          Never send a PIN, password, OTP, card details or a bank statement.
        </p>
      </div>
      <div>
        {error ? (
          <div role="alert">
            Bank details could not be loaded. Do not transfer funds.
            <button className="pill dark" onClick={() => reload(version + 1)}>
              Retry
            </button>
          </div>
        ) : !offline && info === undefined ? (
          <p role="status">Checking availability…</p>
        ) : info || offline ? (
          <div className="bankSheet">
            <div className="kicker">
              <Landmark aria-hidden />{" "}
              {offline ? "Private layout preview" : "Bank transfer"}
            </div>
            {offline && (
              <p>
                No account is configured. Do not transfer funds using this
                preview.
              </p>
            )}
            <dl>
              {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
                <div key={k}>
                  <dt>{labels[k]}</dt>
                  <dd>
                    {info?.[k] || "[" + labels[k].toUpperCase() + "]"}
                    {info && (
                      <button
                        type="button"
                        aria-label={"Copy " + labels[k]}
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(info[k]);
                            say(labels[k] + " copied.");
                          } catch {
                            say("Select the text and copy it manually.");
                          }
                        }}
                      >
                        <Copy size={16} />
                        Copy
                      </button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <p role="status">{copied}</p>
          </div>
        ) : (
          <div className="bankSheet">
            <Landmark />
            <h2>Bank details are unavailable.</h2>
            <p>
              Please wait until the society publishes its approved account here.
              Do not use details forwarded in a message.
            </p>
            <a className="pill dark" href={href("contact")}>
              Contact the society
            </a>
          </div>
        )}
        {info?.form && <ReferenceForm />}
      </div>
    </section>
  );
}
function ReferenceForm() {
  const [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [done, sent] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget,
      fields = Object.fromEntries(new FormData(form));
    wait(true);
    fail("");
    try {
      const r = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, consent: true }),
        signal: AbortSignal.timeout(12000),
      });
      if (r.status !== 202 || !(await r.json()).message)
        throw Error(String(r.status));
      form.reset();
      sent(true);
    } catch (e) {
      fail(
        (e as Error).message === "429"
          ? "Too many attempts. Please wait ten minutes."
          : (e as Error).message === "400"
            ? "Check the transfer date, reference and amount."
            : "We could not confirm the submission. Keep your reference and contact the society. Do not transfer again.",
      );
    } finally {
      wait(false);
    }
  }
  if (done)
    return (
      <div role="status" className="panel">
        <h3>Reference submitted for review</h3>Repeated references are counted
        once. This is not confirmation of funds or a donation receipt. Keep your
        bank record.
      </div>
    );
  return (
    <form method="post" onSubmit={submit} className="panel reportForm">
      <h2>Already transferred?</h2>
      <p>
        Share the details of one transfer. Use the contact above if you need
        help correcting a report.
      </p>
      <label>
        Bank transaction reference
        <input
          name="reference"
          required
          minLength={6}
          maxLength={65}
          pattern={"[a-zA-Z0-9 \\-]+"}
          autoComplete="off"
        />
        <small>6–40 letters or digits, excluding spaces and hyphens</small>
      </label>
      <label>
        Amount in INR
        <input
          name="amount"
          required
          type="number"
          step="0.01"
          min="0.01"
          max="10000000"
        />
      </label>
      <label>
        Transfer date
        <input
          required
          type="date"
          name="sent"
          max={new Date(Date.now() + 19800000).toISOString().slice(0, 10)}
        />
      </label>
      <label>
        Programme preference
        <select name="purpose">
          {purposes.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <label>
        Name for receipt (optional)
        <input name="donor" maxLength={90} />
      </label>
      <label>
        Email for follow-up (optional)
        <input name="email" type="email" maxLength={254} />
      </label>
      <label className="agreement">
        <input type="checkbox" required />I agree to the society storing these
        details for manual review and receipt records.
      </label>
      <a
        href={href("privacy")}
        target="_blank"
        rel="noopener"
        className="underline"
      >
        Read the privacy notice
      </a>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="pill dark">
        {busy ? "Submitting…" : "Submit reference"}
      </button>
    </form>
  );
}
