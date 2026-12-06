import { useRef, useState } from "react";
import { Link } from "react-router";
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useMotionValueEvent,
  useTransform,
  useReducedMotion,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// Edit the text freely, but only describe what your system really does.
const STEPS = [
  {
    title: "Create your account",
    text: "Sign up with your email and pick a plan. The Normal plan is free, so you can start without paying.",
    icon: "user",
    note: "Normal plan is free",
  },
  {
    title: "Upload your documents",
    text: "Drag files in, or take a photo of a paper with your phone. Each file is locked on your device before it is uploaded.",
    icon: "upload",
    note: "Encrypted before upload",
  },
  {
    title: "Organise them",
    text: "Sort files into folders and add tags, so a contract or an ID card takes seconds to find instead of minutes.",
    icon: "folder",
    note: "Folders, tags and search",
  },
  {
    title: "Share or restore when needed",
    text: "Send a link that expires on the day you choose, or go back to an earlier version of a file. Your files stay yours the whole time.",
    icon: "link",
    note: "Silver and up",
  },
];

const ICONS = {
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="M7 9l5-5 5 5" />
      <path d="M5 20h14" />
    </>
  ),
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  link: (
    <>
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
    </>
  ),
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

// Cards slide in from the side they sit on (desktop) as they reach the screen
const cardReveal = {
  hidden: (side) => ({ opacity: 0, x: side * 40, y: 16 }),
  show: { opacity: 1, x: 0, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export default function HowItWorks() {
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const reduce = useReducedMotion();
  const [reached, setReached] = useState(0); // how many steps the line has passed

  // Parallax for the background glows
  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const glowA = useTransform(sectionProgress, [0, 1], reduce ? [0, 0] : [-80, 140]);
  const glowB = useTransform(sectionProgress, [0, 1], reduce ? [0, 0] : [120, -120]);

  // The timeline line draws itself as you scroll down the list of steps
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 70%", "end 60%"],
  });
  const line = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setReached(STEPS.filter((_, i) => p >= (i + 0.35) / STEPS.length).length);
  });

  const isActive = (i) => reduce || i < reached;

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="how-it-works"
        className="relative overflow-hidden bg-gradient-to-bl from-secondary/15 via-base-200 to-primary/15"
      >
        {/* Colour glows that shift as you scroll */}
        <motion.div
          aria-hidden="true"
          style={{ y: glowA }}
          animate={{ x: [0, -40, 0] }}
          transition={{ duration: 15, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-secondary/25 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          style={{ y: glowB }}
          animate={{ x: [0, 40, 0] }}
          transition={{ duration: 17, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-primary/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-16 lg:px-8 lg:py-24">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            className="mx-auto max-w-2xl text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              From sign-up to your first stored file in four steps.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-base-content/70">
              There is nothing to install and nothing to set up. Follow the line down the page.
            </p>
          </motion.div>

          {/* Timeline */}
          <ol ref={listRef} className="relative mt-14 space-y-8 md:space-y-12">
            {/* Track + line that fills while scrolling */}
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-5 top-0 w-0.5 -translate-x-1/2 bg-base-content/10 md:left-1/2"
            >
              <motion.div
                style={{ scaleY: reduce ? 1 : line }}
                className="h-full w-full origin-top bg-primary"
              />
            </div>

            {STEPS.map((s, i) => {
              const side = i % 2 === 0 ? -1 : 1; // which side the card sits on (desktop)
              const active = isActive(i);
              return (
                <li key={s.title} className="relative grid md:grid-cols-2 md:gap-16">
                  {/* Node on the line */}
                  <motion.span
                    animate={{ scale: active ? 1.12 : 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 18 }}
                    className={[
                      "absolute left-5 top-5 z-10 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full border-2 text-sm font-bold transition-colors duration-300 md:left-1/2",
                      active
                        ? "border-primary bg-primary text-primary-content shadow-lg shadow-primary/30"
                        : "border-base-300 bg-base-100 text-base-content/60",
                    ].join(" ")}
                  >
                    {i + 1}
                  </motion.span>

                  {/* Card */}
                  <motion.div
                    custom={side}
                    variants={cardReveal}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.3 }}
                    className={[
                      "ml-14 rounded-2xl border bg-base-100 p-6 shadow-sm transition-[border-color,box-shadow] duration-500 md:ml-0",
                      active ? "border-primary/40 shadow-lg" : "border-base-300",
                      i % 2 === 0 ? "md:col-start-1" : "md:col-start-2",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Icon name={s.icon} />
                      </span>
                      <span className="badge badge-ghost badge-sm">{s.note}</span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-base-content/70">{s.text}</p>
                  </motion.div>
                </li>
              );
            })}
          </ol>

          {/* Closing call to action */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.5 }}
            className="mx-auto mt-14 flex max-w-xl flex-col items-center gap-4 text-center"
          >
            <p className="text-lg font-semibold">Ready to store your first file?</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/register" className="btn btn-primary">
                Start with the free plan
              </Link>
              <a href="#pricing" className="btn btn-ghost">
                Compare plans
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}