import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";

/* ------------------------------------------------------------------ */
/* Edit your plans here. `monthly` is the price per month in your     */
/* currency. Yearly = 10 x monthly (2 months free). Change YEARLY_MONTHS */
/* if you want a different discount.                                   */
/* ------------------------------------------------------------------ */
const CURRENCY = "$";
const YEARLY_MONTHS = 10;
const AUTO_MS = 3000; // time each plan stays on screen (2000-3000 feels quick)

const PLANS = [
  {
    id: "normal",
    name: "Normal",
    tagline: "For getting started with a few important files.",
    monthly: 0,
    storage: "5 GB",
    features: [
      "5 GB encrypted storage",
      "Files up to 100 MB",
      "Only you can open your files",
      "Access from phone and computer",
    ],
    cta: "Start free",
  },
  {
    id: "silver",
    name: "Silver",
    tagline: "For everyday office and personal documents.",
    monthly: 4,
    storage: "100 GB",
    features: [
      "100 GB encrypted storage",
      "Files up to 2 GB",
      "Share links that expire",
      "30-day file history and restore",
      "Two-step login",
    ],
    cta: "Choose Silver",
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "For teams and families who keep everything here.",
    monthly: 9,
    storage: "1 TB",
    features: [
      "1 TB encrypted storage",
      "Files up to 10 GB",
      "Share links with passwords",
      "1-year file history and restore",
      "Recovery key and security alerts",
      "Priority support",
    ],
    cta: "Choose Premium",
  },
];

const EASE = [0.22, 1, 0.36, 1];

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Working late";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function Check() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function Arrow({ dir }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

// Slide animation, direction aware
const slide = {
  enter: (d) => ({ opacity: 0, x: d > 0 ? 60 : -60 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.35, ease: EASE } },
  exit: (d) => ({
    opacity: 0,
    x: d > 0 ? -60 : 60,
    transition: { duration: 0.2 },
  }),
};

function PlanSlider() {
  const [index, setIndex] = useState(1); // start on Silver, the middle plan
  const [dir, setDir] = useState(0);
  const [yearly, setYearly] = useState(false);
  const [hovered, setHovered] = useState(false); // pointer or keyboard focus inside
  const [stopped, setStopped] = useState(false); // user pressed the pause button

  const plan = PLANS[index];
  const running = !hovered && !stopped;

  // Auto slide. The timer restarts after every change, so a manual click
  // never gets followed by an instant jump. It pauses while the person
  // hovers (mouse only), keyboard-focuses or presses the pause button.
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setDir(1);
      setIndex((i) => (i + 1) % PLANS.length);
    }, AUTO_MS);
    return () => clearInterval(t);
  }, [running, index]);

  const price = useMemo(() => {
    if (plan.monthly === 0) return { amount: "0", suffix: "free forever" };
    if (!yearly) return { amount: String(plan.monthly), suffix: "per month" };
    return { amount: String(plan.monthly * YEARLY_MONTHS), suffix: "per year" };
  }, [plan, yearly]);

  const go = (next) => {
    const n = (next + PLANS.length) % PLANS.length;
    setDir(n > index ? 1 : -1);
    setIndex(n);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Subscription plans"
      onKeyDown={onKeyDown}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHovered(true)}
      onBlur={() => setHovered(false)}
      className="w-full max-w-md"
    >
      {/* Billing switch */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Plan" className="join">
          {PLANS.map((p, i) => (
            <button
              key={p.id}
              role="tab"
              type="button"
              aria-selected={i === index}
              onClick={() => go(i)}
              className={[
                "btn btn-sm join-item",
                i === index ? "btn-primary" : "btn-ghost border-base-300",
              ].join(" ")}
            >
              {p.name}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-base-content/70">
          Yearly
          <input
            type="checkbox"
            className="toggle toggle-primary toggle-sm"
            checked={yearly}
            onChange={(e) => setYearly(e.target.checked)}
            aria-label="Show yearly prices"
          />
        </label>
      </div>

      {/* Card */}
      <div className="relative overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={plan.id}
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70) go(index + 1);
              else if (info.offset.x > 70) go(index - 1);
            }}
            className="cursor-grab p-6 active:cursor-grabbing"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${PLANS.length}: ${plan.name}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold tracking-tight">
                  {plan.name}
                </h3>
                <p className="mt-1 max-w-[16rem] text-sm text-base-content/70">
                  {plan.tagline}
                </p>
              </div>
              {plan.id === "silver" && (
                <span className="badge badge-primary badge-sm">
                  Most chosen
                </span>
              )}
            </div>

            <div className="mt-5 flex items-end gap-2">
              <span className="text-5xl font-bold tracking-tight">
                {CURRENCY}
                {price.amount}
              </span>
              <span className="pb-1.5 text-sm text-base-content/60">
                {price.suffix}
              </span>
            </div>
            {yearly && plan.monthly > 0 && (
              <p className="mt-1 text-xs text-success">
                You save {CURRENCY}
                {plan.monthly * (12 - YEARLY_MONTHS)} compared with paying
                monthly.
              </p>
            )}

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-base-200 px-4 py-3">
              <span className="text-2xl font-bold">{plan.storage}</span>
              <span className="text-sm text-base-content/70">
                of private storage
              </span>
            </div>

            <ul className="mt-5 space-y-2.5">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-2.5 text-sm">
                  <Check />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <Link
              to={`/register?plan=${plan.id}${yearly ? "&billing=yearly" : ""}`}
              className={[
                "btn mt-6 w-full",
                plan.id === "silver" ? "btn-primary" : "btn-outline",
              ].join(" ")}
            >
              {plan.cta}
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Countdown bar: fills over AUTO_MS, then the next plan slides in */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-base-200">
          {running && (
            <motion.div
              key={`${index}-${running}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: AUTO_MS / 1000, ease: "linear" }}
              className="h-full origin-left bg-primary"
            />
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          className="btn btn-circle btn-ghost btn-sm"
          aria-label="Previous plan"
          onClick={() => go(index - 1)}
        >
          <Arrow dir="left" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2" aria-hidden="true">
            {PLANS.map((p, i) => (
              <motion.span
                key={p.id}
                animate={{ width: i === index ? 24 : 8 }}
                transition={{ duration: 0.3, ease: EASE }}
                className={[
                  "h-2 rounded-full",
                  i === index ? "bg-primary" : "bg-base-content/20",
                ].join(" ")}
              />
            ))}
          </div>
          <button
            type="button"
            className="btn btn-circle btn-ghost btn-xs"
            aria-label={
              stopped ? "Resume automatic sliding" : "Pause automatic sliding"
            }
            onClick={() => setStopped((v) => !v)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="currentColor"
              aria-hidden="true"
            >
              {stopped ? (
                <path d="M8 5v14l11-7z" />
              ) : (
                <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
              )}
            </svg>
          </button>
        </div>

        <button
          type="button"
          className="btn btn-circle btn-ghost btn-sm"
          aria-label="Next plan"
          onClick={() => go(index + 1)}
        >
          <Arrow dir="right" />
        </button>
      </div>
    </div>
  );
}

const reveal = {
  hidden: { opacity: 0, y: 14 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE, delay: 0.35 + i * 0.1 },
  }),
};

export default function Hero() {
  const hello = useMemo(greeting, []);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="pricing"
        className="relative overflow-hidden bg-gradient-to-br from-primary/15 via-base-200 to-secondary/20"
      >
        {/* Soft colour glows behind the content */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-secondary/25 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Greeting */}
            <div>
              <motion.p
                custom={0}
                variants={reveal}
                initial="hidden"
                animate="show"
                className="text-sm font-medium text-red-600 italic"
              >
                {hello}, welcome to Sealdoc.
              </motion.p>

              <motion.h1
                custom={1}
                variants={reveal}
                initial="hidden"
                animate="show"
                className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl"
              >
                Keep your documents where only you can open them.
              </motion.h1>

              <motion.p
                custom={2}
                variants={reveal}
                initial="hidden"
                animate="show"
                className="mt-5 max-w-lg text-base leading-relaxed text-base-content/70"
              >
                Store office papers, IDs, contracts and family records in one
                private place. Every file is encrypted before it is saved, and
                nobody else, including us, can read it.
              </motion.p>

              <motion.div
                custom={3}
                variants={reveal}
                initial="hidden"
                animate="show"
                className="mt-7 flex flex-wrap gap-3"
              >
                <Link to="/register" className="btn btn-primary">
                  Get started free
                </Link>
                <a href="#security" className="btn btn-ghost">
                  How we protect files
                </a>
              </motion.div>

              <motion.ul
                custom={4}
                variants={reveal}
                initial="hidden"
                animate="show"
                className="mt-8 space-y-2 text-sm text-base-content/70"
              >
                {[
                  "Files are encrypted on your device before upload",
                  "Only the person who uploaded a file can open it",
                  "Cancel or change your plan at any time",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <Check />
                    {t}
                  </li>
                ))}
              </motion.ul>
            </div>

            {/* Plan slider */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.5 }}
              className="flex justify-center lg:justify-end"
            >
              <PlanSlider />
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
