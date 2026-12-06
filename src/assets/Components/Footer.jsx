import { Link } from "react-router";
import { motion, MotionConfig } from "framer-motion";

const PRODUCT = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Security", href: "#security" },
  { label: "FAQ", href: "#faq" },
];

const ACCOUNT = [
  { label: "Log in", to: "/login" },
  { label: "Create account", to: "/register" },
];

const LEGAL = [
  { label: "Privacy policy", to: "/privacy" },
  { label: "Terms of use", to: "/terms" },
  { label: "Contact", to: "/contact" },
];

const EASE = [0.22, 1, 0.36, 1];

// Parent staggers children; each child fades up
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

// Link with a small slide-in underline, same feel as the navbar
function FooterLink({ children, ...props }) {
  const cls =
    "relative inline-block py-0.5 text-sm text-base-content/70 transition-colors duration-200 hover:text-base-content " +
    "after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:scale-x-0 " +
    "after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100";
  if (props.to) return <Link className={cls} {...props}>{children}</Link>;
  return <a className={cls} {...props}>{children}</a>;
}

export default function Footer() {
  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <MotionConfig reducedMotion="user">
      <footer className="border-t border-base-300 bg-base-200">
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mx-auto max-w-6xl px-4 py-12 lg:px-8"
        >
          <div className="grid gap-10 md:grid-cols-12">
            {/* Brand */}
            <motion.div variants={item} className="md:col-span-5">
              <Link to="/" className="group inline-flex items-center gap-2" aria-label="Sealdoc home">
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

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-base-content/70">
                A private place for your office and personal documents. Every file is encrypted,
                and only the person who uploaded it can open it.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-base-300 bg-base-100 px-3 py-1.5 text-xs text-base-content/80">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                </span>
                Encrypted storage is active
              </div>
            </motion.div>

            {/* Link columns */}
            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7"
            >
              <motion.div variants={item}>
                <h3 className="mb-3 text-sm font-semibold">Product</h3>
                <ul className="space-y-1.5">
                  {PRODUCT.map((l) => (
                    <li key={l.label}>
                      <FooterLink href={l.href}>{l.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div variants={item}>
                <h3 className="mb-3 text-sm font-semibold">Account</h3>
                <ul className="space-y-1.5">
                  {ACCOUNT.map((l) => (
                    <li key={l.label}>
                      <FooterLink to={l.to}>{l.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div variants={item} className="col-span-2 sm:col-span-1">
                <h3 className="mb-3 text-sm font-semibold">Company</h3>
                <ul className="space-y-1.5">
                  {LEGAL.map((l) => (
                    <li key={l.label}>
                      <FooterLink to={l.to}>{l.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </nav>
          </div>

          {/* Bottom bar */}
          <motion.div
            variants={item}
            className="mt-10 flex flex-col-reverse items-center justify-between gap-4 border-t border-base-300 pt-6 sm:flex-row"
          >
            <p className="text-xs text-base-content/60">
              © {new Date().getFullYear()} Sealdoc. All rights reserved.
            </p>

            <motion.button
              type="button"
              onClick={toTop}
              whileHover="hover"
              whileTap={{ scale: 0.97 }}
              className="btn btn-sm btn-ghost gap-2"
              aria-label="Back to top"
            >
              Back to top
              <motion.svg
                variants={{ hover: { y: -4 } }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 19V5" />
                <path d="M5 12l7-7 7 7" />
              </motion.svg>
            </motion.button>
          </motion.div>
        </motion.div>
      </footer>
    </MotionConfig>
  );
}