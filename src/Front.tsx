import { useState, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Heart, Pause, Play, User } from "lucide-react";
import { href, label } from "./data";
import { CTA, photo } from "./ui";
import { Picture } from "./arrival";
import { Journal } from "./Journal";
const slides = [
  [
    "schools",
    "Government school funding",
    "Better classrooms",
    "for Dhanoa.",
    "We help government schools pay for classroom furniture, learning materials and repairs that benefit pupils across the school.",
    "An empty classroom with wooden desks",
  ],
  [
    "students",
    "Student assistance",
    "The cost of",
    "staying in school.",
    "Books, a uniform or an exam fee can put a term at risk. Families and teachers can ask the trust for help with an individual expense.",
    "Schoolbooks and a bag on a desk",
  ],
  [
    "trees",
    "Tree plantations",
    "Planting trees",
    "with a future.",
    "We work with residents to identify suitable land, plant saplings and plan for watering and protection through the summer.",
    "A young tree being watered",
  ],
  [
    "relief",
    "Individual and family aid",
    "Help with",
    "daily essentials.",
    "A sudden loss of income can leave a household short of groceries. Families can ask for support privately or through a trusted neighbour.",
    "Groceries on a kitchen table",
  ],
];
function Hero() {
  const [i, set] = useState(0),
    [paused, pause] = useState(
      () => matchMedia("(prefers-reduced-motion:reduce)").matches,
    ),
    [hidden, hide] = useState(false);
  const root = useRef<HTMLElement>(null);
  const [id, category] = slides[i];
  const [visible, display] = useState(0);
  const [imageId, , , , , alt] = slides[visible];
  useEffect(() => {
    if (i === visible) return;
    let active = true;
    const next = new Image();
    next.src = photo(id);
    next
      .decode()
      .then(() => {
        if (active) display(i);
      })
      .catch(() => {
        if (active) {
          pause(true);
          set(visible);
        }
      });
    return () => {
      active = false;
    };
  }, [i, id, visible]);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => hide(!e.isIntersecting));
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused || hidden) return;
    const clock = setInterval(() => {
      if (!document.hidden && !document.querySelector("dialog[open]"))
        set((n) => (n + 1) % slides.length);
    }, 6500);
    return () => clearInterval(clock);
  }, [paused, hidden]);
  const jump = (n: number) => {
    pause(true);
    set((n + slides.length) % slides.length);
  };
  return (
    <section
      className="cover"
      ref={root}
      aria-label="Welfare programmes"
      aria-roledescription="carousel"
      onFocusCapture={(e) => {
        if (!(e.target as Element).closest(".playToggle")) pause(true);
      }}
    >
      <div className="coverImage">
        <Picture
          key={imageId}
          src={photo(imageId)}
          alt={alt}
          loading="eager"
          fetchPriority="high"
        />
      </div>
      <div className="coverText">
        <div className="kicker">
          Social welfare &nbsp; / &nbsp; Dhanoa, Punjab
        </div>
        <div className="headline">
          <h1>
            Here to help
            <br />
            <em>in Dhanoa.</em>
          </h1>
          <p>
            We fund government schools, help students with education costs,
            plant trees and support families facing hardship.
          </p>
        </div>
        <div className="heroLinks">
          <CTA id="contact">Request support</CTA>
          <a href={href("work")}>
            Our programmes <ArrowRight size={17} />
          </a>
        </div>
      </div>
      <a
        className="sceneCaption"
        href={href(id)}
        aria-live={paused ? "polite" : "off"}
      >
        {category} ↗
      </a>
      <div className="slideTools">
        <button aria-label="Previous programme" onClick={() => jump(i - 1)}>
          <ArrowLeft />
        </button>
        <span>0{i + 1} / 04</span>
        <button aria-label="Next programme" onClick={() => jump(i + 1)}>
          <ArrowRight />
        </button>
        <button
          className="playToggle"
          aria-label={paused ? "Play slides" : "Pause slides"}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
      </div>
      <div className="coverTrack">
        {slides.map(([key, name], n) => (
          <button
            key={key}
            aria-label={name}
            aria-current={i === n}
            onClick={() => jump(n)}
          >
            <span
              key={i + "-" + paused + "-" + hidden}
              className={i === n && !paused && !hidden ? "running" : ""}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
export function Home() {
  const [kind, select] = useState("news");
  return (
    <>
      <Hero />
      <section className="wrap priorities">
        <div className="kicker">Our programmes</div>
        <h2>
          Where support <em>goes.</em>
        </h2>
        <div className="priorityGrid">
          {slides.map(([id, name, , , body, alt]) => (
            <a key={id} href={href(id)}>
              <div>
                <Picture src={photo(id)} alt={alt} />
              </div>
              <h3>
                {name}
                <ArrowRight size={21} />
              </h3>
              <p>{body}</p>
            </a>
          ))}
        </div>
      </section>
      <section className="wrap trustBand">
        <div>
          <div className="kicker">Working together</div>
          <h2>
            Mata Amar Kaur
            <br />
            Charitable Society (Regd.)
          </h2>
        </div>
        <div>
          <p>
            Tell us what is needed, where it is needed and who can help us
            understand the request. Please leave private records and identity
            documents out of your first message.
          </p>
          <div className="heroLinks">
            <a className="pill dark" href={href("giving")}>
              <Heart size={17} />
              Donate now
            </a>
            <CTA id="trust">Society profile</CTA>
            <a href={href("involved")}>Volunteer with us ↗</a>
          </div>
        </div>
      </section>
      <section className="wrap missionVision" aria-label="Mission and Vision">
        <div className="mvHead">
          <div>
            <div className="kicker">Our purpose</div>
            <h2>
              Mission &amp; <em>vision.</em>
            </h2>
          </div>
          <a className="pill dark" href={href("giving")}>
            <Heart size={17} />
            Donate to support our mission
          </a>
        </div>
        <div className="mvGrid">
          <article className="mvCard">
            <span className="kicker">Our Mission</span>
            <h3>Practical support that reaches the ground.</h3>
            <p>
              To keep education within reach by funding government school
              classrooms and student expenses, plant and nurture lasting trees,
              and provide private, dignified relief to families facing hardship
              across India.
            </p>
            <a href={href("mission")}>Read full mission ↗</a>
          </article>
          <article className="mvCard accent">
            <span className="kicker">Our Vision</span>
            <h3>Dignity, learning, and thriving communities across India.</h3>
            <p>
              An India where every student can complete their schooling without
              financial barriers, communities care for shared green spaces for
              generations, and neighbours stand together in times of need.
            </p>
            <a href={href("objectives")}>Explore our objectives ↗</a>
          </article>
        </div>
      </section>
      <section
        className="wrap headMessage"
        aria-label="Message from the Head of the Society"
      >
        <div className="headPortrait">
          <div className="headPhotoFrame">
            <User size={52} strokeWidth={1.5} />
            <small style={{ marginTop: "8px", fontWeight: 700 }}>
              Portrait Space
            </small>
            <small>Satnam Singh Dhanoa</small>
          </div>
          <div>
            <strong>Satnam Singh Dhanoa</strong>
            <span>Head of the Society</span>
          </div>
        </div>
        <div>
          <div className="kicker">Message from the Head of the Society</div>
          <h2>
            Serving communities across all of India with dignity and
            accountability.
          </h2>
          <p className="headQuote">
            “At Mata Amar Kaur Charitable Society (Regd.), our duty has always
            been straightforward: stand beside government schools, keep
            determined students in their classrooms, nurture trees that outlast
            us, and reach families in quiet hardship across all of India without
            putting their dignity on display. Every contribution and every hour
            offered by well-wishers is directed with care to real needs on the
            ground.”
          </p>
          <div className="heroLinks">
            <CTA id="operators">Meet the team</CTA>
            <CTA id="about">Our story</CTA>
            <a href={href("contact")}>Write to the team ↗</a>
          </div>
        </div>
      </section>
      <section className="wrap chapter">
        <div className="kicker">From Dhanoa</div>
        <div className="journalBar">
          <h2>
            News &amp; <em>articles.</em>
          </h2>
          <div>
            {["news", "blog"].map((k) => (
              <button
                key={k}
                aria-pressed={k === kind}
                onClick={() => select(k)}
              >
                {label(k)}
              </button>
            ))}
          </div>
        </div>
        <Journal compact key={kind} kind={kind} />
      </section>
    </>
  );
}
