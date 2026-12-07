import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";

const LINKS = [
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How it works" },
  { id: "security", label: "Security" },
  { id: "faq", label: "FAQ" },
];

const MotionLink = motion.create(Link);
const EASE = [0.22, 1, 0.36, 1];

// Stagger variants (desktop links on load, mobile links on open)
const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: -8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};
const mobileList = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } },
};
const mobileItem = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: EASE } },
};

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const { scrollY } = useScroll();

  // Scroll state (also correct after a refresh mid-page)
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 12));
  useEffect(() => setScrolled(window.scrollY > 12), []);

  // Highlight the section in view
  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Close mobile menu with Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const linkClass = (id) =>
    [
      "relative px-1 py-2 text-sm font-medium transition-colors duration-200",
      "after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:w-full after:origin-left",
      "after:bg-primary after:transition-transform after:duration-300",
      active === id
        ? "text-primary after:scale-x-0"
        : "text-base-content/70 hover:text-base-content after:scale-x-0 hover:after:scale-x-100",
    ].join(" ");

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
        className={[
          "sticky top-0 z-50 w-full border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300",
          scrolled
            ? "bg-base-100/80 backdrop-blur-md border-base-300 shadow-sm"
            : "bg-base-100/0 border-transparent",
        ].join(" ")}
      >
        <motion.div
          animate={{ height: scrolled ? 56 : 80 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mx-auto flex max-w-6xl items-center justify-between px-4 lg:px-8"
        >
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2" aria-label="Sealdoc home">
            <motion.span
              whileHover={{ rotate: -6, scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-content"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path
                  d="M8 10V7a4 4 0 0 1 8 0v3"
                  className="transition-transform duration-300 group-hover:-translate-y-[2px]"
                />
              </svg>
            </motion.span>
            <span className="text-xl font-bold tracking-tight">Sealdoc</span>
          </Link>

          {/* Desktop links */}
          <motion.nav
            variants={listVariants}
            initial="hidden"
            animate="show"
            className="hidden items-center gap-7 md:flex"
            aria-label="Main"
          >
            {LINKS.map((l) => (
              <motion.a key={l.id} variants={itemVariants} href={`#${l.id}`} className={linkClass(l.id)}>
                {l.label}
                {active === l.id && (
                  <motion.span
                    layoutId="nav-underline"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                    className="absolute left-0 -bottom-0.5 h-0.5 w-full bg-primary"
                  />
                )}
              </motion.a>
            ))}
          </motion.nav>

          {/* Desktop actions */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4, ease: EASE }}
            className="hidden items-center gap-2 md:flex"
          >
            <Link to="/login" className="btn btn-ghost btn-sm">
              Log in
            </Link>
            <MotionLink
              to="/dashboard"
              className="btn btn-primary btn-sm"
              whileHover={{ y: -2 }}
              whileTap={{ y: 0, scale: 0.97 }}
              animate={{
                boxShadow: [
                  "0 0 0 0 color-mix(in oklab, var(--color-primary, #0d9488) 45%, transparent)",
                  "0 0 0 10px transparent",
                ],
              }}
              transition={{
                boxShadow: { duration: 2.4, ease: "easeOut", delay: 1.2, repeat: 1 },
                y: { type: "spring", stiffness: 400, damping: 20 },
              }}
            >
              Get started free
            </MotionLink>
          </motion.div>

          {/* Mobile toggle */}
          <button
            type="button"
            className="btn btn-ghost btn-square md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-4 w-5">
              <motion.span
                animate={open ? { top: "50%", y: "-50%", rotate: 45 } : { top: 2, y: 0, rotate: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="absolute left-0 h-0.5 w-5 rounded bg-current"
              />
              <motion.span
                animate={open ? { top: "50%", y: "-50%", rotate: -45 } : { top: 12, y: 0, rotate: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="absolute left-0 h-0.5 w-5 rounded bg-current"
              />
            </span>
          </button>
        </motion.div>

        {/* Mobile menu */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="mobile-menu"
              key="mobile-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="overflow-hidden bg-base-100 border-b border-base-300 md:hidden"
            >
              <motion.nav
                variants={mobileList}
                initial="hidden"
                animate="show"
                className="flex flex-col gap-1 px-4 py-3"
                aria-label="Mobile"
              >
                {LINKS.map((l) => (
                  <motion.a
                    key={l.id}
                    variants={mobileItem}
                    href={`#${l.id}`}
                    onClick={() => setOpen(false)}
                    className={[
                      "rounded-lg px-3 py-2 text-base transition-colors duration-300",
                      active === l.id
                        ? "bg-primary/10 font-semibold text-primary"
                        : "hover:bg-base-200",
                    ].join(" ")}
                  >
                    {l.label}
                  </motion.a>
                ))}
                <motion.div variants={mobileItem} className="mt-2 grid grid-cols-2 gap-2">
                  <Link to="/login" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">
                    Log in
                  </Link>
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="btn btn-primary btn-sm">
                    Get started
                  </Link>
                </motion.div>
              </motion.nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </MotionConfig>
  );
}