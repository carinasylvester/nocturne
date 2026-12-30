import {
  useState,
  useCallback,
  useRef,
  useEffect,
  useLayoutEffect,
  lazy,
  Suspense,
} from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/manrope/latin-500.css";
import { scents, sizes, prices, questions, type Item } from "./data";
import "./style.css";
gsap.registerPlugin(ScrollTrigger);
const Viewer = lazy(() => import("./Viewer"));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const num = (n: number) => "0" + (n + 1);
const arrow = (
  <svg width="32" height="16" viewBox="0 0 32 16" aria-hidden="true">
    <path d="M1 8h29m-7-7 7 7-7 7" />
  </svg>
);
const orbit = (
  <svg width="36" height="26" viewBox="0 0 36 26" aria-hidden="true">
    <path d="M13 15V5h10v10M16 21C-3 20-2 12 10 11M26 11c13 2 11 9-5 10l4-4m-4 4 4 4" />
  </svg>
);
type Panel =
  "Menu" | "Fragrance" | "Bag" | "Checkout" | "Confirmation" | "Discovery" | "";
function loadBag(): Item[] {
  try {
    return JSON.parse(localStorage.nocturneBag) || [];
  } catch {
    return [];
  }
}
function App() {
  const [available, enable] = useState(true);
  const unavailable = useCallback(() => enable(false), []);
  function turn() {
    show("");
    requestAnimationFrame(() =>
      stage.current?.querySelector(".bottle")?.dispatchEvent(new Event("turn")),
    );
  }
  const [id, setId] = useState(0),
    [panel, show] = useState<Panel>(""),
    [note, setNote] = useState(0),
    [size, select] = useState(1),
    [bag, setBag] = useState<Item[]>(loadBag),
    [answers, answer] = useState<number[]>([]);
  const dialog = useRef<HTMLDialogElement>(null),
    stage = useRef<HTMLElement>(null),
    touch = useRef([0, 0]);
  const scent = scents[id],
    sum = bag.reduce((a, b) => a + b.qty * prices[b.size], 0);
  useEffect(() => {
    try {
      localStorage.nocturneBag = JSON.stringify(bag);
    } catch {}
  }, [bag]);
  useLayoutEffect(() => {
    const el = dialog.current!;
    if (panel) {
      el.showModal();
      el.scrollTop = 0;
      el.querySelector("button")?.focus({ preventScroll: true });
    } else el.close();
    document.body.style.overflow = panel ? "hidden" : "";
  }, [panel]);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: stage.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => setId(Math.round(self.progress * 3)),
      });
      if (!reduce.matches) {
        gsap.from("header,.controls", {
          opacity: 0,
          duration: 1.15,
          delay: 0.2,
        });
        gsap.from(".scene", { scale: 1.09, duration: 2.2, ease: "power3.out" });
        gsap.from(".atelier img", {
          yPercent: -9,
          scrollTrigger: {
            trigger: ".atelier",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    });
    return () => ctx.revert();
  }, []);
  useLayoutEffect(() => {
    setNote(0);
    if (!reduce.matches)
      gsap.fromTo(
        ".copy>*",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.075,
          duration: 0.8,
          ease: "power3.out",
          overwrite: true,
        },
      );
  }, [id]);
  function jump(i: number) {
    show("");
    const next = (i + 4) % 4;
    setId(next);
    window.scrollTo(
      0,
      (next *
        (stage.current!.offsetHeight -
          stage.current!.firstElementChild!.clientHeight)) /
        3,
    );
  }
  function section(anchor: string) {
    show("");
    requestAnimationFrame(() =>
      document
        .getElementById(anchor)
        ?.scrollIntoView({ behavior: reduce.matches ? "instant" : "smooth" }),
    );
  }
  function quiz() {
    answer([]);
    show("Discovery");
  }
  function add() {
    const exists = bag.find((x) => x.id === id && x.size === size);
    setBag(
      exists
        ? bag.map((x) => (x === exists ? { ...x, qty: x.qty + 1 } : x))
        : [...bag, { id, size, qty: 1 }],
    );
    show("Bag");
  }
  function change(item: Item, n: number) {
    setBag(
      bag
        .map((x) => (x === item ? { ...x, qty: x.qty + n } : x))
        .filter((x) => x.qty > 0),
    );
  }
  const match =
    answers.find((a) => answers.filter((x) => x === a).length > 1) ??
    answers[2];
  return (
    <>
      <main>
        <section
          ref={stage}
          className="stage"
          aria-label="Fragrance collection"
        >
          <div
            className={"hero h" + id}
            onPointerMove={(e) => {
              if (!reduce.matches && e.pointerType === "mouse")
                gsap.to(".scene", {
                  x: (e.clientX / innerWidth - 0.5) * 14,
                  y: (e.clientY / innerHeight - 0.5) * 10,
                  duration: 1.2,
                  overwrite: "auto",
                });
            }}
            onTouchStart={(e) =>
              (touch.current = [e.touches[0].clientX, e.touches[0].clientY])
            }
            onTouchEnd={(e) => {
              let dx = e.changedTouches[0].clientX - touch.current[0];
              if (
                Math.abs(dx) > 60 &&
                Math.abs(dx) >
                  Math.abs(e.changedTouches[0].clientY - touch.current[1])
              )
                jump(id - Math.sign(dx));
            }}
          >
            <div className="scene">
              {scents.map((s, i) => (
                <img
                  key={s.name}
                  className={i === id ? "active" : ""}
                  src={i + ".webp"}
                  fetchPriority={i ? "low" : "high"}
                  alt={i === id ? s.name + " eau de parfum" : ""}
                />
              ))}
              {available && (
                <Suspense fallback={null}>
                  <Viewer id={id} unavailable={unavailable} />
                </Suspense>
              )}
            </div>
            <div className="dust" aria-hidden>
              {Array.from({ length: 38 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 47) % 100) + "%",
                    top: ((i * 27) % 100) + "%",
                    animationDelay: -i * 1.7 + "s",
                  }}
                />
              ))}
            </div>
            <header>
              <button onClick={() => show("Menu")}>
                <svg width="29" height="16">
                  <path d="M0 4h28M0 12h28" />
                </svg>
                Menu
              </button>
              <button className="logo" onClick={() => jump(0)}>
                Nocturne
              </button>
              <button onClick={() => show("Bag")}>
                Bag ({bag.reduce((a, x) => a + x.qty, 0)})
                <svg width="20" height="24">
                  <path d="M3 8h14l1 13H2ZM7 10V6a3 3 0 0 1 6 0v4" />
                </svg>
              </button>
            </header>
            <div className="copy" aria-live="polite">
              <div className="meta">
                N° {num(id)} <span /> Eau de parfum
              </div>
              <h1>
                {id === 0 ? (
                  <>
                    After <em>Hours</em>
                  </>
                ) : (
                  scent.name
                )}
              </h1>
              <div className="keys">
                {scent.key.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
              <button className="primary" onClick={() => show("Fragrance")}>
                Discover fragrance {arrow}
              </button>
            </div>
            <div className="controls">
              <div className="pager">
                <button
                  aria-label="Previous fragrance"
                  onClick={() => jump(id - 1)}
                >
                  {arrow}
                </button>
                <button
                  aria-label="Next fragrance"
                  onClick={() => jump(id + 1)}
                >
                  {arrow}
                </button>
                <span>{num(id)}</span>
                <div className="track">
                  {scents.map((s, i) => (
                    <button
                      key={i}
                      aria-label={s.name}
                      aria-current={id === i}
                      onClick={() => jump(i)}
                    />
                  ))}
                </div>
                04
              </div>
              <button
                className="scroll"
                onClick={() => (id === 3 ? section("house") : jump(id + 1))}
              >
                Scroll to explore <span />
              </button>
              {available && (
                <button onClick={turn}>{orbit} Rotate bottle</button>
              )}
            </div>
          </div>
        </section>
        <section className="atelier" id="house">
          <figure>
            <img
              src="house.webp"
              loading="lazy"
              alt="A drop of oil beside the gold-stamped Nocturne box"
            />
          </figure>
          <article>
            <small>The house</small>
            <h2>
              Composed
              <br />
              <em>by hand.</em>
            </h2>
            <p>
              Nocturne is an independent perfume house. Each composition begins
              with a small observation, often written down at the end of the
              day. The smell of rain on hot stone. Tea left in a cup.
            </p>
            <p>
              We weigh the first trials by hand and wear them from morning to
              midnight. What stays on a sleeve the next day decides what goes
              into the bottle.
            </p>
            <button className="line" onClick={() => jump(0)}>
              Explore the collection {arrow}
            </button>
          </article>
        </section>
        <section className="discover">
          <small>Scent discovery</small>
          <h2>
            Find your <em>fragrance.</em>
          </h2>
          <button className="primary" onClick={quiz}>
            Take the quiz {arrow}
          </button>
        </section>
      </main>
      <footer>
        <button className="logo" onClick={() => jump(0)}>
          Nocturne
        </button>
        <button onClick={() => show("Menu")}>Menu</button>
        <button onClick={() => show("Bag")}>Shopping bag</button>
        <button onClick={() => jump(0)}>Back to top ↑</button>
      </footer>
      <dialog
        ref={dialog}
        aria-label={panel || "Nocturne"}
        onCancel={() => show("")}
        onClick={(e) => {
          if (
            e.target === dialog.current &&
            e.clientX < dialog.current.getBoundingClientRect().left
          )
            show("");
        }}
      >
        <div className="bar">
          <small>{panel}</small>
          <button aria-label="Close" onClick={() => show("")}>
            <svg width="24" height="24">
              <path d="m3 3 18 18M3 21 21 3" />
            </svg>
          </button>
        </div>
        <div className="content" key={panel}>
          {panel === "Menu" && (
            <nav>
              {scents.map((s, i) => (
                <button key={i} onClick={() => jump(i)}>
                  <small>{num(i)}</small>
                  {s.name}
                </button>
              ))}
              <button className="line" onClick={quiz}>
                Find your fragrance {arrow}
              </button>
              <button className="line" onClick={() => section("house")}>
                The house {arrow}
              </button>
              <button className="line" onClick={() => show("Bag")}>
                Shopping bag {arrow}
              </button>
            </nav>
          )}
          {panel === "Fragrance" && (
            <>
              <small>N° {num(id)} — Eau de parfum</small>
              <h2>{scent.name}</h2>
              <p>{scent.story}</p>
              <div className="sizes">
                {sizes.map((v, i) => (
                  <button
                    key={i}
                    aria-pressed={size === i}
                    onClick={() => select(i)}
                  >
                    {v} ml
                  </button>
                ))}
              </div>
              <button className="primary" onClick={add}>
                Add to bag <span>${prices[size]}</span>
              </button>
              <h3>Olfactory pyramid</h3>
              <div className="pyramid">
                <div
                  role="img"
                  aria-label={scent.notes[note]}
                  style={{
                    backgroundPosition: (id * 100) / 3 + "% " + note * 50 + "%",
                  }}
                />
                <div>
                  {["Top", "Heart", "Base"].map((n, i) => (
                    <button
                      key={n}
                      aria-pressed={note === i}
                      onClick={() => setNote(i)}
                    >
                      <small>{n}</small>
                      {scent.notes[i]}
                    </button>
                  ))}
                </div>
              </div>
              {available && (
                <button className="line" onClick={turn}>
                  {orbit} Rotate bottle
                </button>
              )}
            </>
          )}
          {panel === "Discovery" &&
            (answers.length < 3 ? (
              <div aria-live="polite">
                <small>Question {num(answers.length)} / 03</small>
                <h2>{questions[answers.length][0]}</h2>
                {questions[answers.length].slice(1).map((_, i) => {
                  const k = (i + answers.length) % 4;
                  return (
                    <button
                      key={i}
                      className="option"
                      onClick={() => answer([...answers, k])}
                    >
                      {questions[answers.length][k + 1]}
                      {arrow}
                    </button>
                  );
                })}
                {answers.length > 0 && (
                  <button
                    className="line"
                    onClick={() => answer(answers.slice(0, -1))}
                  >
                    ← Back
                  </button>
                )}
              </div>
            ) : (
              <>
                <small>Your fragrance</small>
                <h2>{scents[match].name}</h2>
                <img
                  className="result"
                  src={match + ".webp"}
                  alt={scents[match].name}
                />
                <p>{scents[match].story}</p>
                <button
                  className="primary"
                  onClick={() => {
                    jump(match);
                    show("Fragrance");
                  }}
                >
                  Discover fragrance {arrow}
                </button>
                <button className="line" onClick={quiz}>
                  Start over
                </button>
              </>
            ))}
          {panel === "Bag" &&
            (bag.length ? (
              <>
                <h2>Your bag</h2>
                {bag.map((x) => (
                  <div className="item" key={x.id + "-" + x.size}>
                    <img alt="" src={x.id + ".webp"} />
                    <div>
                      {scents[x.id].name}
                      <small>{sizes[x.size]} ml</small>
                      <div>
                        <button
                          aria-label="Decrease quantity"
                          onClick={() => change(x, -1)}
                        >
                          −
                        </button>
                        {x.qty}
                        <button
                          aria-label="Increase quantity"
                          onClick={() => change(x, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <span>
                      ${x.qty * prices[x.size]}
                      <button onClick={() => change(x, -x.qty)}>Remove</button>
                    </span>
                  </div>
                ))}
                <p>Complimentary shipping</p>
                <button className="primary" onClick={() => show("Checkout")}>
                  Checkout · ${sum} {arrow}
                </button>
                <button className="line" onClick={() => show("")}>
                  Continue exploring
                </button>
              </>
            ) : (
              <>
                <h2>Your bag is empty.</h2>
                <button className="primary" onClick={() => show("Menu")}>
                  Explore fragrances {arrow}
                </button>
              </>
            ))}
          {panel === "Checkout" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setBag([]);
                show("Confirmation");
              }}
            >
              <h2>Delivery</h2>
              <p>
                Simulated checkout. Use fictional details. Nothing is sent or
                stored.
              </p>
              {[
                "Full name",
                "Email",
                "Street address",
                "City",
                "Postal code",
                "Country",
              ].map((label) => (
                <label key={label}>
                  {label}
                  <input
                    type={label === "Email" ? "email" : "text"}
                    autoComplete="off"
                    required
                    pattern={label === "Email" ? undefined : ".*\\S.*"}
                  />
                </label>
              ))}
              <p>Shipping included · Demo payment</p>
              <button className="primary">
                Place demo order · ${sum} {arrow}
              </button>
              <button
                type="button"
                className="line"
                onClick={() => show("Bag")}
              >
                Return to bag
              </button>
            </form>
          )}
          {panel === "Confirmation" && (
            <>
              <h2>Thank you.</h2>
              <p>
                Your simulated order is complete. No payment was taken and no
                shipment will be made.
              </p>
              <button className="line" onClick={() => jump(0)}>
                Back to collection {arrow}
              </button>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
