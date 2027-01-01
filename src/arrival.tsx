import {
  createContext,
  useState,
  useEffect,
  useRef,
  useContext,
  type ReactNode,
  type ComponentProps,
} from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { href, offline, path } from "./data";
import { Mark, Modal, notify } from "./ui";

const key = "dhanoa_choice_v1";
const lifetime = 180 * 86400;
type Choice = "all" | "necessary";
function read(): Choice | null {
  try {
    const stored = offline
      ? JSON.parse(localStorage.getItem(key) || "null")
      : null;
    const value = offline
      ? stored?.until > Date.now()
        ? stored.value
        : null
      : document.cookie
          .split("; ")
          .find((x) => x.startsWith(key + "="))
          ?.split("=")[1];
    return value === "all" || value === "necessary" ? value : null;
  } catch {
    return null;
  }
}
function Intro({ finish }: { finish: () => void }) {
  const el = useRef<HTMLDialogElement>(null);
  const [leaving, setLeaving] = useState(false);

  function exitSmoothly() {
    if (leaving) return;
    setLeaving(true);
    setTimeout(finish, 850);
  }

  useEffect(() => {
    el.current?.showModal();
    const timer = setTimeout(exitSmoothly, 2400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <dialog
      className={"arrival " + (leaving ? "leaving" : "")}
      ref={el}
      onCancel={(e) => {
        e.preventDefault();
        exitSmoothly();
      }}
      aria-label="Welcome Aboard to Mata Amar Kaur Charitable Society (Regd.)"
    >
      <div className="welcomeBody">
        <div className="arrivalMotes" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="welcomeLogoWrap">
          <div className="welcomeGlow" aria-hidden="true" />
          <div className="orbitRing1" aria-hidden="true" />
          <div className="orbitRing2" aria-hidden="true" />
          <Mark />
        </div>
        <div className="welcomeBadge">Welcome Aboard</div>
        <div className="welcomeTitle">
          Mata Amar Kaur
          <br />
          <em>Charitable Society (Regd.)</em>
        </div>
        <p className="welcomeSub">
          Education · Environment · Family Relief — Serving Across All of India
        </p>
        <div className="welcomeLine" />
      </div>
      <button type="button" onClick={exitSmoothly}>
        Enter website <ArrowRight size={17} />
      </button>
    </dialog>
  );
}
const Context = createContext({
  maps: false,
  settings: () => {},
  replay: () => {},
});
export const usePreferences = () => useContext(Context);
export function Arrival({ children }: { children: ReactNode }) {
  const [intro, start] = useState(false),
    [choice, set] = useState(read),
    [open, show] = useState(false),
    [maps, allow] = useState(false);
  const [traffic, consent] = useState(false),
    [ask, prompt] = useState(false);
  function allowStats(yes: boolean) {
    consent(yes);
    prompt(false);
    try {
      localStorage.setItem("trust_stats", yes ? "yes" : "no");
      if (!yes) localStorage.removeItem("trust_browser");
    } catch {}
  }
  useEffect(() => {
    if (
      offline ||
      navigator.doNotTrack === "1" ||
      (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    )
      return;
    try {
      const v = localStorage.getItem("trust_stats");
      consent(v === "yes");
      prompt(!v && path() === "home");
    } catch {}
  }, []);
  const currentRoute = path();
  const counted = useRef<string | null>(null);
  useEffect(() => {
    if (
      !traffic ||
      offline ||
      counted.current === currentRoute ||
      navigator.doNotTrack === "1" ||
      (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    )
      return;
    try {
      const key = path().split("/")[0];
      if (["confirm", "unsubscribe", "manage"].includes(key)) return;
      let record = JSON.parse(localStorage.getItem("trust_browser") || "null");
      if (!record || record.until < Date.now()) {
        record = { id: crypto.randomUUID(), until: Date.now() + 30 * 864e5 };
        localStorage.setItem("trust_browser", JSON.stringify(record));
      }
      const pages: Record<string, string> = {
        home: "Home",
        schools: "School funding",
        students: "Student assistance",
        trees: "Tree planting",
        relief: "Family aid",
        contact: "Contact",
        giving: "Donations",
        news: "News",
        blog: "Blog",
      };
      counted.current = currentRoute;
      fetch("/api/visit", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: pages[key] || "Other",
          consent: true,
          visitor: record.id,
        }),
      }).catch(() => {});
    } catch {}
  }, [traffic, currentRoute]);
  const toast = useContext(notify);
  const settings = () => {
    allow(choice === "all");
    show(true);
  };
  function save(next: Choice) {
    try {
      if (offline)
        localStorage.setItem(
          key,
          JSON.stringify({ value: next, until: Date.now() + lifetime * 1000 }),
        );
      else
        document.cookie =
          key +
          "=" +
          next +
          "; Path=/; SameSite=Lax; Max-Age=" +
          lifetime +
          (location.protocol === "https:" ? "; Secure" : "");
    } catch {}
    set(next);
    show(false);
    toast(
      read() === next
        ? "Preferences saved."
        : "Preferences apply to this page only. Browser storage is unavailable.",
    );
  }
  function finish() {
    try {
      sessionStorage.setItem("dhanoa_arrived", "1");
      localStorage.setItem("dhanoa_last_visit", String(Date.now()));
    } catch {}
    start(false);
  }
  useEffect(() => {
    try {
      const arrived = sessionStorage.getItem("dhanoa_arrived");
      const lastVisit = Number(localStorage.getItem("dhanoa_last_visit") || 0);
      const longAbsence = !lastVisit || Date.now() - lastVisit > 7 * 864e5;
      const reducedMotion = matchMedia(
        "(prefers-reduced-motion:reduce)",
      ).matches;
      localStorage.setItem("dhanoa_last_visit", String(Date.now()));
      if (!arrived && longAbsence && !reducedMotion) {
        sessionStorage.setItem("dhanoa_arrived", "1");
        start(true);
      }
    } catch {}
  }, []);
  useEffect(() => {
    function sync() {
      if (document.visibilityState === "visible") {
        const next = read();
        if (next) set(next);
      }
    }
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return (
    <Context.Provider
      value={{ maps: choice === "all", settings, replay: () => start(true) }}
    >
      {children}
      {ask && !open && (
        <aside className="optIn" aria-label="Optional visit counting">
          <span>
            Allow page counts with a random browser ID for 30 days?{" "}
            <a className="underline" href={href("privacy")}>
              Privacy
            </a>
          </span>
          <button onClick={() => allowStats(false)}>Decline</button>
          <button onClick={() => allowStats(true)}>Allow</button>
        </aside>
      )}
      {intro && <Intro finish={finish} />}
      {open && (
        <Modal close={() => show(false)}>
          <section className="preferences">
            <div className="kicker">Your privacy</div>
            <h2>Cookie settings</h2>
            {!offline && (
              <label>
                <input
                  type="checkbox"
                  checked={traffic}
                  onChange={(e) => allowStats(e.target.checked)}
                />
                Allow optional traffic statistics (applies immediately)
              </label>
            )}
            <strong>Essential · Always on</strong>
            <p>
              We save your choice for 180 days and remember the welcome screen
              for this tab. There are no advertising cookies.
            </p>
            <label>
              <input
                type="checkbox"
                checked={maps}
                onChange={(e) => allow(e.target.checked)}
              />
              Allow Google Maps
            </label>
            <p>
              When you load the map, Google receives your IP address and browser
              information and may set cookies. You can still open the external
              map link if you decline.
            </p>
            <button
              className="pill dark"
              onClick={() => save(maps ? "all" : "necessary")}
            >
              Save preferences
            </button>
          </section>
        </Modal>
      )}
    </Context.Provider>
  );
}
export function LegalLinks() {
  const { settings, replay } = usePreferences();
  return (
    <div className="legalLinks">
      <a href={href("terms")}>Terms & conditions</a>
      <a href={href("privacy")}>Privacy</a>
      <a href={href("transfer-help")}>Transfer help</a>
      <a href={href("cookies")}>Cookie policy</a>
      <button onClick={settings}>Cookie settings</button>
      <button onClick={replay}>
        <RotateCcw size={15} />
        Replay intro
      </button>
    </div>
  );
}
export function Picture(props: ComponentProps<"img">) {
  const [state, set] = useState("loading");
  return (
    <img
      loading="lazy"
      decoding="async"
      {...props}
      className={
        (props.className || "") + " " + (state === "loading" ? "skeleton" : "")
      }
      aria-busy={state === "loading"}
      onLoad={() => set("ready")}
      onError={() => set("failed")}
    />
  );
}
