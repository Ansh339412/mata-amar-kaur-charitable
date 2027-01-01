import { useContext, useState, type FormEvent } from "react";
import { ArrowRight, Mail, MapPin, Phone, Navigation } from "lucide-react";
import { office, offline, href } from "./data";
import { neonFunctionUrl } from "./neonClient";
import { notify, photo } from "./ui";
async function api(action: string, data: object) {
  const res = await fetch((neonFunctionUrl || "") + "/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw Error(
      "This service is currently unavailable. Please try again later.",
    );
  const value = await res.json();
  if (!res.ok) throw Error(value.message);
  return value;
}
export function Form({
  mode,
}: {
  mode: "contact" | "subscribe" | "confirm" | "unsubscribe";
}) {
  const toast = useContext(notify),
    [busy, set] = useState(false),
    [result, done] = useState("");
  const contact = mode === "contact",
    sub = mode === "subscribe";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (offline) {
      toast("You are offline. Nothing was sent.");
      return;
    }
    set(true);
    const form = e.currentTarget;
    try {
      const fd = new FormData(form);
      const phoneCode = String(fd.get("phoneCode") || "").trim();
      const phoneNumber = String(fd.get("phoneNumber") || "").trim();
      const res = await api(mode, {
        ...Object.fromEntries(fd),
        ...(contact
          ? {
              phone: [phoneCode, phoneNumber].filter(Boolean).join(" "),
              message: "[" + fd.get("topic") + "] " + fd.get("message"),
            }
          : {}),
        token: new URLSearchParams(location.search).get("token"),
      });
      done(res.message);
      toast(res.message);
      form.reset();
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      set(false);
    }
  }
  if (result) return <p role="status">{result}</p>;
  return (
    <form
      method="post"
      aria-busy={busy}
      onSubmit={submit}
      className={"flex gap-3 " + (sub ? "signup" : "flex-col")}
    >
      {contact && (
        <label>
          Your name
          <input
            required
            name="name"
            autoComplete="name"
            aria-label="Your name"
            maxLength={100}
          />
        </label>
      )}
      {(contact || sub) && (
        <>
          <label className="mailLabel">
            Email address
            <input
              type="email"
              aria-label="Email address"
              required
              maxLength={254}
              name="email"
              autoComplete="email"
            />
          </label>
          <input name="website" hidden tabIndex={-1} autoComplete="off" />
        </>
      )}
      {contact && (
        <label>
          Phone number (India +91 default, or enter any country code)
          <div className="flex gap-2">
            <input
              type="text"
              name="phoneCode"
              aria-label="Country calling code"
              defaultValue="+91"
              list="calling-codes"
              required
              maxLength={8}
              placeholder="+91"
              style={{ width: "110px", flexShrink: 0 }}
            />
            <input
              type="tel"
              name="phoneNumber"
              aria-label="Phone number"
              autoComplete="tel-national"
              required
              maxLength={20}
              placeholder="98143 92265"
            />
          </div>
          <datalist id="calling-codes">
            <option value="+91">India (+91)</option>
            <option value="+1">USA / Canada (+1)</option>
            <option value="+44">United Kingdom (+44)</option>
            <option value="+61">Australia (+61)</option>
            <option value="+971">UAE (+971)</option>
            <option value="+65">Singapore (+65)</option>
            <option value="+49">Germany (+49)</option>
            <option value="+33">France (+33)</option>
            <option value="+39">Italy (+39)</option>
            <option value="+34">Spain (+34)</option>
            <option value="+81">Japan (+81)</option>
            <option value="+82">South Korea (+82)</option>
            <option value="+86">China (+86)</option>
            <option value="+977">Nepal (+977)</option>
            <option value="+880">Bangladesh (+880)</option>
            <option value="+94">Sri Lanka (+94)</option>
            <option value="+92">Pakistan (+92)</option>
            <option value="+60">Malaysia (+60)</option>
            <option value="+966">Saudi Arabia (+966)</option>
            <option value="+974">Qatar (+974)</option>
            <option value="+64">New Zealand (+64)</option>
            <option value="+27">South Africa (+27)</option>
            <option value="+55">Brazil (+55)</option>
          </datalist>
        </label>
      )}
      {contact && (
        <label>
          Enquiry type
          <select
            name="topic"
            aria-label="Enquiry type"
            required
            className="border rounded-xl p-3 bg-white w-full"
            defaultValue=""
          >
            <option disabled value="">
              Choose a subject
            </option>
            {[
              "Government schools",
              "Student assistance",
              "Tree planting",
              "Family support",
              "Volunteering",
              "Donation enquiry",
              "Other",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      )}
      {contact && (
        <label>
          Message
          <textarea
            required
            name="message"
            aria-label="Message"
            maxLength={2950}
            rows={5}
            placeholder="How can we help?"
          />
        </label>
      )}
      <button className={"pill " + (sub ? "" : "dark")} disabled={busy}>
        {busy
          ? "Please wait…"
          : contact
            ? "Send message"
            : sub
              ? "Subscribe"
              : mode === "confirm"
                ? "Confirm subscription"
                : "Unsubscribe"}
        <ArrowRight size={17} />
      </button>
    </form>
  );
}
export function Visit({ contact = false }) {
  const q = encodeURIComponent(office.address);
  return (
    <div className="pair">
      <div>
        <h2>{contact ? "Write to us" : "Find us"}</h2>
        <p className="line">
          <MapPin />
          {office.address}
        </p>
        {!contact && (
          <p>
            For a group visit, confirm the entrance, where a vehicle can drop
            people off and whether there is a place to wait. If you are visiting
            for a camp, follow the venue details in the event notice.
          </p>
        )}
        {contact && offline && (
          <p>
            The form is offline. You can call or email the society directly.
          </p>
        )}
        {office.email && (
          <a className="line contactLink" href={"mailto:" + office.email}>
            <Mail />
            {office.email}
          </a>
        )}
        {office.phone && (
          <a
            className="line contactLink"
            href={"tel:" + office.phone.replace(/\s/g, "")}
          >
            <Phone />
            {office.phone}
          </a>
        )}
        {!office.confirmed && (
          <p className="notice">
            This search shows the village area. Please confirm the exact office
            location and visiting hours before travelling.
          </p>
        )}
        <a
          className="line underline"
          href={"https://www.google.com/maps/search/?api=1&query=" + q}
          target="_blank"
          rel="noreferrer"
        >
          <Navigation size={18} />
          Open in Google Maps
        </a>
        <a
          className="line underline"
          href={href(contact ? "visit" : "contact")}
        >
          {contact ? "Plan your visit" : "Send an enquiry"} →
        </a>
        {contact && !offline && (
          <iframe
            title="Dhanoa, Punjab — Google Maps"
            className="w-full h-64 rounded-2xl border-0 mt-5 skeleton"
            loading="lazy"
            onLoad={(e) => e.currentTarget.classList.remove("skeleton")}
            src={"https://www.google.com/maps?q=" + q + "&z=12&output=embed"}
          />
        )}
      </div>
      {contact ? (
        <div className="panel">
          <Form mode="contact" />
          <a className="text-sm underline" href={href("privacy")}>
            How your details are used
          </a>
        </div>
      ) : !offline ? (
        <iframe
          title="Dhanoa area search"
          className="w-full h-96 rounded-3xl border-0 skeleton"
          loading="lazy"
          onLoad={(e) => e.currentTarget.classList.remove("skeleton")}
          src={"https://www.google.com/maps?q=" + q + "&z=12&output=embed"}
        />
      ) : (
        <div
          className="map"
          style={{ backgroundImage: "url(" + photo("2") + ")" }}
        >
          <a
            className="pill"
            href={"https://www.google.com/maps/search/?api=1&query=" + q}
            target="_blank"
            rel="noreferrer"
          >
            <MapPin size={18} />
            Open in Google Maps
          </a>
        </div>
      )}
    </div>
  );
}
