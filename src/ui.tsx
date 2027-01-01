import {
  useRef,
  useState,
  useEffect,
  type ReactNode,
  createContext,
} from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";
import { href, label, menu } from "./data";
export const notify = createContext<(s: string, error?: boolean) => void>(
  () => {},
);
export const photo = (name: string) =>
  (window as Window & { pictures?: Record<string, string> }).pictures?.[name] ||
  "/" + name + ".webp";
export function Brand() {
  return (
    <a href={href("home")} className="brand flex items-center gap-2.5">
      <Mark />
      <span>
        Mata Amar Kaur<small>Charitable Society (Regd.)</small>
      </span>
    </a>
  );
}
export function CTA({
  id,
  children,
  dark = false,
}: {
  id: string;
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <a className={"pill " + (dark ? "dark" : "")} href={href(id)}>
      {children}
      <ArrowUpRight size={19} />
    </a>
  );
}
export function Header({ route }: { route: string }) {
  const [open, toggle] = useState(""),
    [mobile, show] = useState(false);
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    if (mobile)
      el.current?.querySelector<HTMLButtonElement>("nav button")?.focus();
  }, [mobile]);
  function close() {
    toggle("");
    show(false);
  }
  useEffect(() => {
    function click(e: MouseEvent) {
      if (
        !el.current ||
        !e.composedPath().includes(el.current) ||
        (e.target as Element).closest("a")
      )
        close();
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        const nav = el.current;
        if (nav?.querySelector(".hamburger[aria-expanded=true]"))
          (nav.querySelector(".hamburger") as HTMLElement).focus();
        else
          (
            nav?.querySelector("nav button[aria-expanded=true]") as HTMLElement
          )?.focus();
        close();
      }
    }
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <header ref={el}>
      <Brand />
      <nav
        onBlur={(e) => {
          if (
            mobile &&
            e.relatedTarget &&
            !e.currentTarget.contains(e.relatedTarget) &&
            !(e.relatedTarget as HTMLElement).closest(".hamburger")
          )
            close();
        }}
        id="navigation"
        aria-label="Main"
        className={mobile ? "shown" : ""}
      >
        {Object.entries(menu).map(([title, ids]) => (
          <div
            key={title}
            className="relative"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse" && !mobile) toggle(title);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse" && !mobile)
                toggle((x) => (x === title ? "" : x));
            }}
            onBlur={(e) => {
              if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
                toggle((x) => (x === title ? "" : x));
            }}
          >
            <button
              className={
                "flex gap-1 items-center " +
                (ids.includes(route) ? "active" : "")
              }
              aria-expanded={open === title}
              onClick={(e) =>
                toggle(
                  e.detail && !mobile && matchMedia("(hover:hover)").matches
                    ? title
                    : open === title
                      ? ""
                      : title,
                )
              }
            >
              {title}
              <ChevronDown size={15} />
            </button>
            {open === title && (
              <div className="pop">
                {ids.map((i) => (
                  <a
                    key={i}
                    aria-current={route === i ? "page" : undefined}
                    href={href(i)}
                  >
                    {label(i)}
                    <ArrowUpRight size={15} />
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
        <a
          className={route === "contact" ? "active" : ""}
          href={href("contact")}
        >
          Contact
        </a>
      </nav>
      <a className="pill dark" href={href("giving")}>
        <Heart size={17} />
        Donate
      </a>
      <button
        className="hamburger"
        aria-controls="navigation"
        aria-label={mobile ? "Close menu" : "Open menu"}
        aria-expanded={mobile}
        onClick={() => show(!mobile)}
      >
        {mobile ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export function Tilt({ children, id }: { children: ReactNode; id: string }) {
  return (
    <a
      href={href(id)}
      className="tilt"
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion:reduce)").matches
        )
          return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transform =
          "perspective(850px) rotateX(" +
          (0.5 - (e.clientY - r.y) / r.height) * 9 +
          "deg) rotateY(" +
          ((e.clientX - r.x) / r.width - 0.5) * 10 +
          "deg) translateY(-6px)";
      }}
      onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
    >
      {children}
      <span className="go">
        <ArrowRight size={21} />
      </span>
    </a>
  );
}
export function Modal({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Details"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        {children}
        <button aria-label="Close" className="close" onClick={close}>
          <X />
        </button>
      </div>
    </dialog>
  );
}
export function Heading({ tag, title }: { tag: string; title: string }) {
  const words = title.split(" "),
    last = words.pop();
  return (
    <div className="heading">
      <div className="kicker">{tag}</div>
      <h1>
        {words.join(" ")} <em>{last}</em>
      </h1>
    </div>
  );
}

export function Mark() {
  return (
    <img
      src="/logo.jpg"
      alt=""
      width={48}
      height={48}
      className="brandLogo"
      aria-hidden="true"
    />
  );
}
