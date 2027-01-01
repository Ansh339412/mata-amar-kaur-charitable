import { Arrival, LegalLinks, Picture } from "./arrival";
import { Policy } from "./policies";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  Flower2,
  CheckCircle,
  AlertCircle,
  User,
  X,
} from "lucide-react";
import {
  pages,
  operators,
  directory,
  label,
  href,
  path,
  offline,
  society,
} from "./data";
import { Brand, notify, Modal, CTA, photo, Heading, Header } from "./ui";
import { Giving } from "./Giving";
import { Visit, Form } from "./forms";
import "./style.css";

import { Home } from "./Front";
import { Journal } from "./Journal";
import { Chatbot } from "./Chatbot";
function Paths({ ids }: { ids: string[] }) {
  return (
    <div className="paths">
      {ids.map((id) => (
        <a key={id} href={href(id)}>
          {label(id)}
          <ArrowRight size={16} />
        </a>
      ))}
    </div>
  );
}
function Gallery() {
  const [active, pick] = useState("");
  return (
    <>
      <div className="photos">
        {["schools", "students", "trees", "relief", "2"].map((x, i) => (
          <button
            key={x}
            aria-label={"Enlarge image " + (i + 1)}
            onClick={() => pick(x)}
          >
            <Picture
              src={photo(x)}
              alt={
                [
                  "Classroom desks",
                  "Books and a school bag",
                  "Watering a sapling",
                  "Household groceries",
                  "Canal",
                ][i]
              }
            />
          </button>
        ))}
      </div>
      {active && (
        <Modal close={() => pick("")}>
          <Picture src={photo(active)} alt="Enlarged illustration" />
        </Modal>
      )}
    </>
  );
}
function Operators() {
  return (
    <>
      <div className="pair">
        <div>
          <h2>Trust Leadership &amp; Team</h2>
          <p>
            Mata Amar Kaur Charitable Society (Regd.) is based in Dhanoa, Punjab
            and serves communities across all of India. Reach out to any office
            bearer or use the contact form for a direct reply.
          </p>
          <Paths ids={["board", "members", "trust"]} />
          <br />
          <CTA id="contact" dark>
            Contact the team
          </CTA>
        </div>
        <div className="teamGrid">
          {operators.map((p) => (
            <article className="teamCard" key={p.role}>
              <div className="teamPhotoFrame">
                <User size={34} strokeWidth={1.5} />
                <small>Photo Space</small>
              </div>
              <div className="teamRole">{p.role}</div>
              <h3>{p.name}</h3>
              <p>“{p.bio}”</p>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
function Inside({ route }: { route: string }) {
  const article = /^(news|blog)\/([a-z0-9-]+)$/.exec(route);
  if (article) return <Journal kind={article[1]} slug={article[2]} />;
  const p = Object.hasOwn(pages, route) ? pages[route] : undefined;
  const special: Record<string, React.ReactNode> = {
    blog: <Journal kind="blog" />,
    news: <Journal kind="news" />,
    operators: <Operators />,
    contact: <Visit contact />,
    visit: <Visit />,
    giving: <Giving />,
    gallery: <Gallery />,
    confirm: <Form mode="confirm" />,
    unsubscribe: <Form mode="unsubscribe" />,
    terms: <Policy id="terms" />,
    cookies: <Policy id="cookies" />,
    "transfer-help": <Policy id="transfer-help" />,
    privacy: <Policy id="privacy" />,
  };
  if (!p && !Object.hasOwn(special, route))
    return (
      <section className="missing">
        <div className="relative">
          <Flower2 size={60} />
          <h1>
            4<em>0</em>4
          </h1>
          <h2>Off the village path.</h2>
          <p>We couldn’t find this page.</p>
          <CTA id="home">Back home</CTA>
        </div>
      </section>
    );
  return (
    <section className="wrap inside">
      <Heading
        tag={(p?.group || "Community") + " / Dhanoa, Punjab"}
        title={
          route === "confirm"
            ? "Confirm newsletter"
            : route === "unsubscribe"
              ? "Unsubscribe"
              : p && !special[route]
                ? p.title
                : label(route)
        }
      />
      {p && special[route] && <p className="lead">{p.intro}</p>}
      {special[route]}
      {p && p.items.length > 0 && (
        <div className={special[route] ? "extraDetails" : "pair detailPair"}>
          {!special[route] && (
            <div>
              {" "}
              <p className="lead">{p!.intro}</p>
              {["about", "trust", "board", "branches", "members"].includes(
                route,
              ) && (
                <Paths
                  ids={[
                    "about",
                    "work",
                    "board",
                    "branches",
                    "operators",
                  ].filter((x) => x !== route)}
                />
              )}
              {["schools", "trees", "relief", "students"].includes(route) && (
                <Picture
                  className="programmePhoto"
                  src={photo(route)}
                  alt=""
                  loading="eager"
                />
              )}
              {["objectives", "work", "mission"].includes(route) && (
                <div className="mb-8">
                  <Paths ids={["schools", "students", "trees", "relief"]} />
                </div>
              )}
              <CTA
                dark
                id={
                  route === "photos"
                    ? "archive"
                    : route === "archive"
                      ? "gallery"
                      : route === "board"
                        ? "operators"
                        : route === "news"
                          ? "blog"
                          : "contact"
                }
              >
                {route === "photos"
                  ? "Photo archive"
                  : route === "archive"
                    ? "Gallery"
                    : route === "board"
                      ? "Contact the team"
                      : route === "news"
                        ? "Read our blog"
                        : "Get in touch"}
              </CTA>
            </div>
          )}
          <div>
            {p!.items.map(([a, b], i) => (
              <article className="item" key={a}>
                <small>0{i + 1}</small>
                <div>
                  <h2 className="itemTitle">{a}</h2>
                  <p>{b}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
      {route === "giving" && (
        <Paths ids={["transfer-help", "privacy", "contact"]} />
      )}
    </section>
  );
}
function Footer() {
  return (
    <footer>
      <div className="pair">
        <div>
          <div className="kicker">The newsletter</div>
          <h2>
            Stay in <em>touch.</em>
          </h2>
        </div>
        <div>
          <p>
            Receive village stories and society announcements by email. You’ll
            confirm your address before receiving an issue and can unsubscribe
            from any edition.
          </p>
          {offline && <small>Subscriptions are unavailable offline.</small>}
          <Form mode="subscribe" />
          <a className="text-xs underline" href={href("privacy")}>
            Privacy & unsubscribe
          </a>
        </div>
      </div>
      <div className="directory">
        <div>
          <Brand />
          <p>Dhanoa, Punjab, India</p>
        </div>
        {Object.entries(directory).map(([name, arr]) => (
          <div key={name}>
            <strong>{name}</strong>
            {arr.map((i) => (
              <a key={i} href={href(i)}>
                {label(i)}
              </a>
            ))}
          </div>
        ))}
      </div>
      <LegalLinks />
      <Paths ids={["work", "giving"]} />
      {!offline && (
        <a href="/manage/" className="staffLink">
          Staff sign-in ↗
        </a>
      )}
      <br />
      <small>
        © Mata Amar Kaur Charitable Society (Regd.) · Dhanoa, Punjab
      </small>
      <small>Designed &amp; Developed by Anshpreet Singh</small>
    </footer>
  );
}
export function App() {
  const [route, go] = useState(path),
    [alert, set] = useState<{ message: string; error: boolean } | null>(null);
  useEffect(() => {
    const change = () => {
      go(path());
      requestAnimationFrame(() =>
        document.getElementById("main")?.focus({ preventScroll: true }),
      );
      set(null);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("popstate", change);
    window.addEventListener("hashchange", change);

    return () => {
      window.removeEventListener("popstate", change);
      window.removeEventListener("hashchange", change);
    };
  }, []);
  useEffect(() => {
    if (offline && !route.includes("/"))
      document.title =
        (["confirm", "unsubscribe"].includes(route)
          ? "Newsletter"
          : label(route)) +
        " · " +
        society;
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("arrived");
          io.unobserve(e.target);
        }
      }),
    );
    document
      .querySelectorAll(
        ".wrap>.heading,.item,.feature,.tiles,.posts,.photos,.chapter",
      )
      .forEach((el) => {
        el.classList.add("reveal");
        io.observe(el);
      });
    return () => io.disconnect();
  }, [route]);
  useEffect(() => {
    if (alert) {
      const id = setTimeout(() => set(null), 6500);
      return () => clearTimeout(id);
    }
  }, [alert]);
  return (
    <notify.Provider
      value={(message, error = false) => set({ message, error })}
    >
      <Arrival>
        <a
          className="skip"
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("main")?.focus();
          }}
        >
          Skip to content
        </a>
        <Header route={route} />
        <main id="main" tabIndex={-1} key={route}>
          {route === "home" ? <Home /> : <Inside route={route} />}
        </main>
        <Footer key={"footer" + route} />
      </Arrival>
      <Chatbot />
      {alert && (
        <div role="alert" className={"toast " + (alert.error ? "error" : "")}>
          {alert.error ? <AlertCircle /> : <CheckCircle />}
          {alert.message}
          <button aria-label="Dismiss" onClick={() => set(null)}>
            <X size={18} />
          </button>
        </div>
      )}
    </notify.Provider>
  );
}
if (typeof document !== "undefined" && document.getElementById("root"))
  createRoot(document.getElementById("root")!).render(<App />);
