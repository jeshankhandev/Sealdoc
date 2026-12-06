import { useRef } from "react";
import { motion, MotionConfig, useScroll, useTransform, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// Edit the text freely, but only describe what your system really does.
const POINTS = [
  {
    title: "Locked on your device",
    text: "Every file is encrypted on your phone or computer before it is uploaded. We store the locked copy, never the readable one.",
    icon: "lock",
  },
  {
    title: "Only your key opens it",
    text: "Your files can only be opened with your own key. We do not keep a copy of it, so we cannot open your files for ourselves or for anyone else.",
    icon: "key",
  },
  {
    title: "Sign-in protection",
    text: "Turn on two-step login so a stolen password is not enough to get into your account.",
    icon: "shield",
    plan: "Silver and up",
  },
  {
    title: "Recovery key and alerts",
    text: "Keep a recovery key somewhere safe, and get a warning when someone signs in from a new device.",
    icon: "bell",
    plan: "Premium",
  },
];

const ICONS = {
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9" />
      <path d="M16 7l3 3" />
      <path d="M14 9l2 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.1-7.5 9.5-4.4-1.4-7.5-4.9-7.5-9.5V6L12 3z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6L6 18" />,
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
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};
const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const rowIn = {
  hidden: { opacity: 0, x: 32 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } },
};

// A line with a small locked dot that travels down it
function Connector() {
  return (
    <div className="relative ml-6 h-12 w-px bg-neutral-content/20" aria-hidden="true">
      <motion.span
        animate={{ y: [0, 44], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 1.8, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.4 }}
        className="absolute -left-[5px] top-0 h-[11px] w-[11px] rounded-full bg-primary shadow-[0_0_12px] shadow-primary"
      />
    </div>
  );
}

function FlowCard() {
  const box = "rounded-xl border border-neutral-content/15 bg-neutral-content/5 px-4 py-3";
  return (
    <div className="rounded-2xl border border-neutral-content/15 bg-neutral-content/5 p-6 backdrop-blur-sm">
      <p className="text-sm font-semibold">What happens to a file you upload</p>

      <div className="mt-5">
        <div className={box}>
          <p className="text-xs text-neutral-content/60">On your device</p>
          <p className="mt-1 text-sm font-medium">Employment contract.pdf</p>
          <p className="mt-0.5 text-xs text-neutral-content/60">Readable, and only here</p>
        </div>

        <Connector />

        <div className={box}>
          <p className="text-xs text-neutral-content/60">Sent and stored</p>
          <p className="mt-1 break-all font-mono text-sm text-primary">a8F3k2Q9x7LmZ0pR4tVb</p>
          <p className="mt-0.5 text-xs text-neutral-content/60">Locked and unreadable</p>
        </div>

        <Connector />

        <div className={box}>
          <p className="text-xs text-neutral-content/60">Vault servers</p>
          <p className="mt-1 text-sm font-medium">Keep the locked copy only</p>
          <p className="mt-0.5 text-xs text-neutral-content/60">No key, so nothing to read</p>
        </div>
      </div>
    </div>
  );
}

export default function Security() {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const glowA = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-60, 140]);
  const glowB = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [100, -120]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={ref}
        id="security"
        className="relative overflow-hidden bg-neutral text-neutral-content"
      >
        <motion.div
          aria-hidden="true"
          style={{ y: glowA }}
          animate={{ x: [0, 40, 0] }}
          transition={{ duration: 15, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/25 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          style={{ y: glowB }}
          animate={{ x: [0, -40, 0] }}
          transition={{ duration: 18, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-secondary/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-16 lg:px-8 lg:py-24">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            className="max-w-2xl"
          >
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Your files are locked before they ever reach us.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-content/70">
              Vault is designed so that even if someone got into our servers, all they would find is
              locked files they cannot read.
            </p>
          </motion.div>

          <div className="mt-12 grid items-start gap-10 lg:grid-cols-2">
            {/* Left: how a file travels */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.25 }}
            >
              <FlowCard />
            </motion.div>

            {/* Right: the protections */}
            <motion.ul
              variants={list}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              className="space-y-4"
            >
              {POINTS.map((p) => (
                <motion.li
                  key={p.title}
                  variants={rowIn}
                  className="flex gap-4 rounded-2xl border border-neutral-content/15 bg-neutral-content/5 p-5"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/20 text-primary">
                    <Icon name={p.icon} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold">{p.title}</h3>
                      {p.plan && <span className="badge badge-sm border-neutral-content/20 bg-transparent text-neutral-content/70">{p.plan}</span>}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-neutral-content/70">{p.text}</p>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {/* Honest limits */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            className="mt-10 rounded-2xl border border-neutral-content/15 p-6 lg:p-8"
          >
            <h3 className="text-lg font-semibold">What we cannot do, on purpose</h3>
            <ul className="mt-4 grid gap-3 text-sm text-neutral-content/80 md:grid-cols-2">
              <li className="flex gap-3">
                <Icon name="x" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Read your files, or open them for anyone else.
              </li>
              <li className="flex gap-3">
                <Icon name="x" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Bring your files back if you lose both your password and your recovery key.
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-neutral-content/60">
              No online service can promise that nothing will ever go wrong. What we can promise is how
              Vault is built: nobody but you holds the key to your files.
            </p>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}