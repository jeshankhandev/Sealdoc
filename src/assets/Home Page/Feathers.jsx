import { useRef } from "react";
import { motion, MotionConfig, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// Plan names match the Normal / Silver / Premium plans in Hero.jsx.
// Edit the text freely, but only list what your system really does.
const SMALL_FEATURES = [
  {
    title: "Find any file fast",
    text: "Put files in folders, add tags and search by name. Your documents stay easy to find as the pile grows.",
    icon: "search",
  },
  {
    title: "Share with an expiry date",
    text: "Send a link that stops working after the day you choose. Premium links can also have a password.",
    icon: "link",
    plan: "Silver and up",
  },
  {
    title: "Restore older versions",
    text: "Saved over the wrong file? Go back to an earlier copy. History lasts 30 days on Silver and 1 year on Premium.",
    icon: "history",
    plan: "Silver and up",
  },
  {
    title: "Two-step login",
    text: "Add a code from your phone when you sign in, so a stolen password alone cannot open your account.",
    icon: "shield",
    plan: "Silver and up",
  },
  {
    title: "Phone and computer",
    text: "Upload a photo of a paper from your phone and open it on your computer a minute later.",
    icon: "devices",
  },
];

const DEMO_FILES = [
  { name: "Employment contract.pdf", size: "1.2 MB" },
  { name: "National ID scan.jpg", size: "860 KB" },
  { name: "Tax return 2025.xlsx", size: "430 KB" },
];

const ICONS = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
    </>
  ),
  history: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
      <path d="M3.5 4v4.5H8" />
      <path d="M12 8v4.5l3 1.8" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.1-7.5 9.5-4.4-1.4-7.5-4.9-7.5-9.5V6L12 3z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  devices: (
    <>
      <rect x="3" y="5" width="13" height="9" rx="1.5" />
      <path d="M7 18h5" />
      <rect x="18" y="9" width="3.5" height="9" rx="1" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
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

// Scroll reveals: every block animates in when IT reaches the screen,
// so scrolling down feels like the section is building itself.
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};
// Small cards rise up and settle; the column index gives a slight stagger
const cardReveal = {
  hidden: { opacity: 0, y: 56, scale: 0.95 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.7, ease: EASE, delay: (i % 3) * 0.12 },
  }),
};
// The big card slides in from the left
const mainReveal = {
  hidden: { opacity: 0, x: -56 },
  show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: EASE } },
};
const inView = { once: true, amount: 0.25 };

// Demo file list: rows slide in one by one, then each lock and badge pops in
const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.35 } },
};
const rowVariants = {
  hidden: { opacity: 0, x: -28 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE, delayChildren: 0.2 } },
};
const popVariants = {
  hidden: { opacity: 0, scale: 0.4 },
  show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 420, damping: 14 } },
};

export default function Features() {
  const sectionRef = useRef(null);
  const reduce = useReducedMotion();

  // 0 when the section starts entering the screen, 1 when it has fully left
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const range = (a, b) => (reduce ? [0, 0] : [a, b]);
  const glowA = useTransform(scrollYProgress, [0, 1], range(-60, 160)); // moves down
  const glowB = useTransform(scrollYProgress, [0, 1], range(100, -140)); // moves up
  const headingY = useTransform(scrollYProgress, [0, 1], range(40, -40)); // drifts slower than the page
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="features"
        className="relative overflow-hidden bg-gradient-to-br from-primary/15 via-base-200 to-secondary/20"
      >
        {/* Scroll progress line along the top of the section */}
        {!reduce && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: progress }}
            className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left bg-primary"
          />
        )}

        {/* Colour glows: they drift sideways on their own and move up or down as you scroll */}
        <motion.div
          aria-hidden="true"
          style={{ y: glowA }}
          animate={{ x: [0, 40, 0] }}
          transition={{ duration: 14, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl sm:h-80 sm:w-80"
        />
        <motion.div
          aria-hidden="true"
          style={{ y: glowB }}
          animate={{ x: [0, -40, 0] }}
          transition={{ duration: 16, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-secondary/25 blur-3xl sm:h-96 sm:w-96"
        />

        {/* RESPONSIVE: 16px side padding on phones, 24px on tablets, 32px on desktop */}
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <motion.div style={{ y: headingY }} className="max-w-2xl">
            <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
              {/* RESPONSIVE: smaller heading on small phones */}
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Keep every important paper in one place, and stay in control of who sees it.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-base-content/70">
                Vault is built for the documents you cannot afford to lose or leak: contracts, IDs, tax
                papers and family records.
              </p>
            </motion.div>
          </motion.div>

          {/* RESPONSIVE: 1 column on phones, 2 on tablets, 3 on desktop */}
          <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {/* Main feature: full width on phone and tablet, 2 columns x 2 rows on desktop */}
            <motion.article
              variants={mainReveal}
              initial="hidden"
              whileInView="show"
              viewport={inView}
              className="flex flex-col justify-between gap-8 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:col-span-2 sm:p-6 lg:row-span-2 lg:p-8"
            >
              <div className="max-w-md">
                <motion.span
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 3, ease: "easeInOut", repeat: Infinity }}
                  className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-content shadow-lg shadow-primary/30"
                >
                  <Icon name="lock" className="h-6 w-6" />
                </motion.span>
                <h3 className="mt-5 text-xl font-bold tracking-tight sm:text-2xl">
                  Encrypted before it leaves your device
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-base-content/70">
                  Each file is locked on your own phone or computer, then uploaded. What we store is
                  unreadable, and only the person who uploaded a file can open it.
                </p>
              </div>

              {/* Small illustration: files lock one by one, a scan line sweeps across */}
              <div className="relative overflow-hidden rounded-xl">
                <motion.ul variants={listVariants} className="space-y-2" aria-label="Example of stored files">
                  {DEMO_FILES.map((f) => (
                    <motion.li
                      key={f.name}
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 rounded-xl border border-base-300 bg-base-200 px-3 py-3 sm:px-4"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <motion.span
                          variants={popVariants}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-base-100 text-primary"
                        >
                          <Icon name="lock" className="h-4 w-4" />
                        </motion.span>
                        <span className="truncate text-sm font-medium">{f.name}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3 text-xs text-base-content/60">
                        {/* RESPONSIVE: hide the file size on small phones so the name has room */}
                        <span className="hidden sm:inline">{f.size}</span>
                        <motion.span
                          variants={popVariants}
                          className="badge badge-success badge-sm badge-outline whitespace-nowrap"
                        >
                          Encrypted
                        </motion.span>
                      </span>
                    </motion.li>
                  ))}
                </motion.ul>

                <motion.div
                  aria-hidden="true"
                  initial={{ x: "-100%" }}
                  whileInView={{ x: "500%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 2.5, delay: 2 }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-primary/25 to-transparent"
                />
              </div>
            </motion.article>

            {/* Smaller features */}
            {SMALL_FEATURES.map((f, i) => (
              <motion.article
                key={f.title}
                variants={cardReveal}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={inView}
                whileHover={{ y: -6, transition: { type: "spring", stiffness: 300, damping: 20 } }}
                className={`group rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-primary/40 hover:shadow-lg sm:p-6 ${
                  // RESPONSIVE: on the 2-column tablet layout, the last card spans both columns so it is not left alone
                  i === SMALL_FEATURES.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-content">
                    <Icon name={f.icon} />
                  </span>
                  {f.plan && <span className="badge badge-ghost badge-sm whitespace-nowrap">{f.plan}</span>}
                </div>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/70">{f.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}