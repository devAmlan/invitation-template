import {
  Children,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { MotionConfig, motion, type Variants } from "framer-motion";
import { createRoot } from "react-dom/client";
import "./index.css";

// Edit the invitation text here. Each entry is one card; scrolling one screen moves to the next.
const slides: ReactNode[] = [
  <>
    <div className="mono">N&thinsp;S</div>
    <div className="date">26 · 12 · 2026</div>
  </>,
  <>
    <div className="ar" dir="rtl" lang="ar">
      بسم الله الرحمن الرحيم
    </div>
    <div className="rule" />
    <div className="small">
      Late Haji Sayed Jameel Ahmed &amp;
      <br />
      Hajjani Johra Begum
    </div>
    <div className="small it">
      cordially invite you and request the pleasure of your company to grace the
      wedding ceremony of grandson
    </div>
  </>,
  <>
    <div className="name">Sayed Naved Ali</div>
    <div className="small it">
      S/o. Mrs. Shamim Bano &amp;
      <br />
      Mr. Sayed Shahid Ali
      <br />
      Rajgarh (Biaora) M.P.
    </div>
    <div className="small weds">WEDS</div>
    <div className="name">Saba Pathan</div>
    <div className="small it">
      D/o. Mrs. Tarannum Bano &amp;
      <br />
      Mr. Abdul Kadeer Pathan
      <br />
      Maksudangarh Dist. Guna
    </div>
  </>,
  <>
    <div className="head">DEPARTURE OF BARAT</div>
    <div className="rule" />
    <div className="date">Friday, 25 December 2026</div>
    <div className="small">2:00 PM</div>
    <div className="small it">From Rajbagh Resort, Rajgarh</div>
  </>,
  <>
    <div className="small">Programme, InshaAllah</div>
    <div className="ev">Nikah Ceremony</div>
    <div className="small it">
      Friday, 25 December 2026
      <br />
      After Namaz-e-Magrib
    </div>
    <div className="small">
      Sawariya Marriage Garden,
      <br />
      Maksudangarh
    </div>
  </>,
  <>
    <div className="ev">Dawat-e-Walima</div>
    <div className="small it">
      Saturday, 26 December 2026
      <br />
      7:00 PM onwards
    </div>
    <div className="small">Rajbagh Resort, Rajgarh</div>
    <div className="rule" />
    <div className="small it">
      Desiring your presence:
      <br />
      <b>Sayed Shahid Ali</b> &amp; all family members
    </div>
    <div className="small it">Sweet request: Sayed Bilal Ali</div>
  </>,
];

// Background behind each card above: 'taj' = garden view (text sits in the upper sky), 'sky' = open arch.
const views: ("taj" | "sky")[] = [
  "taj",
  "sky",
  "sky",
  "taj",
  "sky",
  "sky",
];

// Each line of a card rises in, one after another, when the card reaches the centre of its scroll.
const card: Variants = {
  hidden: { transition: { staggerChildren: 0.05, staggerDirection: -1 } },
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } },
};
const line: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  },
};
const rule: Variants = {
  hidden: { opacity: 0, scaleX: 0 },
  show: {
    opacity: 0.6,
    scaleX: 1,
    transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
  },
};
const lines = (body: ReactNode) =>
  Children.map(
    (body as ReactElement<{ children: ReactNode }>).props.children,
    (el) => {
      const isRule =
        (el as ReactElement<{ className?: string }>)?.props?.className ===
        "rule";
      return isRule ? (
        <motion.div className="rule" variants={rule} />
      ) : (
        <motion.div variants={line}>{el}</motion.div>
      );
    },
  );

// How far a curtain's inner edge is drawn back at full opening, by height (0 = rod, 1 = hem):
// almost nothing at the rod (the curtains stay joined under the arch), most at the tie-back
// just below the middle, flaring back out toward the hem.
const drape = (t: number) =>
  0.02 + 0.93 * Math.exp(-(((t - 0.55) / (t < 0.55 ? 0.3 : 0.55)) ** 2));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const ROWS = 48;

// Each curtain is cut into thin horizontal strips; every strip is squeezed toward the pillar by
// its own amount, so the fabric itself bunches into the drape. A rAF loop adds wind on top.
function Curtain({ side, p }: { side: "l" | "r"; p: number }) {
  const half = useRef<HTMLDivElement>(null);
  const pRef = useRef(p);
  pRef.current = p;

  useEffect(() => {
    const el = half.current!;
    const rows = [...el.children] as HTMLElement[];
    const phase = side === "l" ? 0 : 1.3;
    let raf = 0;
    const frame = (ms: number) => {
      const p = pRef.current;
      const e = ease(p);
      const tm = ms / 1000;
      // gusts are strongest mid-opening, and none while fully closed so no gap shows
      const gust = still
        ? 0
        : (0.015 + 0.05 * Math.sin(Math.PI * p)) * Math.min(1, p * 5);
      const w = Array.from({ length: ROWS + 1 }, (_, k) => {
        const t = k / ROWS;
        const wind =
          gust *
          (0.25 + t) *
          (Math.sin(tm * 1.7 + t * 4 + phase) +
            0.4 * Math.sin(tm * 3.1 - t * 7));
        return Math.min(1, Math.max(0.03, 1 - drape(t) * e + wind));
      });
      rows.forEach(
        (r, i) => (r.style.transform = `scaleX(${Math.max(w[i], w[i + 1])})`),
      );
      const edge = w.map(
        (v, k) =>
          `${side === "l" ? v * 100 : 100 - v * 100}% ${(k / ROWS) * 100}%`,
      );
      const outer =
        side === "l" ? ["0% 100%", "0% 0%"] : ["100% 100%", "100% 0%"];
      el.style.clipPath = `polygon(${[...outer, ...edge].join(",")})`;
      el.style.setProperty("--sh", String(Math.min(1, e * 1.6)));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [side]);

  return (
    <div
      ref={half}
      className={`half ${side}`}
      style={{ opacity: clamp((1 - p) / 0.2) }}
    >
      {Array.from({ length: ROWS }, (_, i) => (
        <div
          key={i}
          className="row"
          style={{ top: `${(i / ROWS) * 100}%`, "--i": i } as CSSProperties}
        />
      ))}
    </div>
  );
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

function App() {
  // s = how many screens have been scrolled. 0→1 opens the curtains, card k is centred at s = k + 1.
  const [s, setS] = useState(0);
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() =>
        setS(scrollY / (stage.current?.clientHeight || innerHeight)),
      );
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  const open = clamp(s);
  // blend between the two views, interpolating from one card's view to the next
  const at = Math.min(Math.max(s - 1, 0), views.length - 1);
  const a = views[Math.floor(at)] === "taj" ? 1 : 0;
  const b = views[Math.ceil(at)] === "taj" ? 1 : 0;
  const taj = a + (b - a) * (at - Math.floor(at));
  const zoom = still
    ? 1
    : 1 + Math.min(Math.max(s - 1, 0), views.length) * 0.025;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="track"
        style={{ height: `${(slides.length + 1) * 100}svh` }}
      >
        <main
          ref={stage}
          className="stage"
          style={{ "--zoom": zoom } as CSSProperties}
        >
          <div className="art bg skyview" />
          {taj > 0 && (
            <div className="art bg tajview" style={{ opacity: taj }} />
          )}

          {/* text lives in the centre arch */}
          <div className="panel copies">
            {slides.map((body, k) => {
              const d = s - (k + 1); // -0.5..0.5 around this card's moment
              const last = k === slides.length - 1;
              const o = clamp(
                (0.5 - Math.abs(last ? Math.min(d, 0) : d)) / 0.25,
              );
              if (!o) return null;
              return (
                <div
                  key={k}
                  className={`copy ${views[k]}`}
                  style={{
                    opacity: o,
                    transform: still
                      ? undefined
                      : `translateY(${-d * 12}cqw) scale(${1 - Math.abs(d) * 0.06})`,
                  }}
                >
                  <motion.div
                    className="lines"
                    variants={card}
                    initial="hidden"
                    animate={Math.abs(d) < 0.3 ? "show" : "hidden"}
                  >
                    {lines(body)}
                  </motion.div>
                </div>
              );
            })}
          </div>

          {open < 1 && (
            <>
              <Curtain side="l" p={open} />
              <Curtain side="r" p={open} />
              {/* the arch frame stays still on top while the curtains move behind it */}
              <div className="art frame" />
            </>
          )}

          <div className="panel hintbox">
            <div className="hint" style={{ opacity: clamp(1 - s * 5) }}>
              Scroll to open
              <span aria-hidden>⌄</span>
            </div>
          </div>
        </main>
      </div>
      <div className="rotate" role="alert">
        <span>Naved &amp; Saba</span>
        Please rotate your phone to portrait
      </div>
    </MotionConfig>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
