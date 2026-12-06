import { useRef, useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// Edit the answers so they match your real system and prices.
const FAQS = [
  {
    q: "Can anyone at Vault read my files?",
    a: "No. Files are locked on your device before they are uploaded, and we do not keep a copy of your key. We store only the locked version, so we cannot open it.",
  },
  {
    q: "What happens if I forget my password?",
    a: "Because only you hold the key to your files, a forgotten password can be a real problem. Premium includes a recovery key you can store somewhere safe. If you lose both your password and your recovery key, we cannot bring your files back.",
  },
  {
    q: "Is the Normal plan really free?",
    a: "Yes. Normal gives you 5 GB of encrypted storage at no cost, with files up to 100 MB. You can move to Silver or Premium whenever you need more space.",
  },
  {
    q: "Can I change my plan or cancel later?",
    a: "Yes, you can change or cancel your plan at any time from your account.",
  },
  {
    q: "What kinds of files can I store?",
    a: "Any kind: PDFs, photos, scans, spreadsheets and more. The biggest single file you can upload depends on your plan: 100 MB on Normal, 2 GB on Silver and 10 GB on Premium.",
  },
  {
    q: "How do share links work?",
    a: "On Silver and Premium you can create a link to a file and choose the day it stops working. Premium links can also be protected with a password.",
  },
  {
    q: "Can I use Vault on my phone?",
    a: "Yes. You can upload a photo of a paper from your phone and open it on your computer afterwards.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};
const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const rowIn = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

function PlusIcon({ open }) {
  return (
    <span className="relative block h-4 w-4" aria-hidden="true">
      <span className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 rounded bg-current" />
      <motion.span
        animate={{ rotate: open ? 90 : 0, opacity: open ? 0 : 1 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 rounded bg-current"
      />
    </span>
  );
}

function Item({ faq, id, open, onToggle }) {
  return (
    <motion.div
      variants={rowIn}
      className={[
        "rounded-2xl border bg-base-100 shadow-sm transition-[border-color,box-shadow] duration-300",
        open ? "border-primary/40 shadow-lg" : "border-base-300",
      ].join(" ")}
    >
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`faq-panel-${id}`}
          id={`faq-button-${id}`}
          className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-base font-semibold"
        >
          <span className={open ? "text-primary" : ""}>{faq.q}</span>
          <span className={["grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors duration-300", open ? "bg-primary text-primary-content" : "bg-base-200"].join(" ")}>
            <PlusIcon open={open} />
          </span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="panel"
            id={`faq-panel-${id}`}
            role="region"
            aria-labelledby={`faq-button-${id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-sm leading-relaxed text-base-content/70">{faq.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [openIndex, setOpenIndex] = useState(0); // first question open; click again to close

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const glowA = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-60, 140]);
  const glowB = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [100, -120]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={ref}
        id="faq"
        className="relative overflow-hidden bg-gradient-to-br from-primary/15 via-base-200 to-secondary/20"
      >
        <motion.div
          aria-hidden="true"
          style={{ y: glowA }}
          animate={{ x: [0, 40, 0] }}
          transition={{ duration: 14, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/20 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          style={{ y: glowB }}
          animate={{ x: [0, -40, 0] }}
          transition={{ duration: 17, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-secondary/25 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-16 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-5">
            {/* Heading + contact */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              className="lg:col-span-2"
            >
              <div className="lg:sticky lg:top-28">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Questions people ask before they start.</h2>
                <p className="mt-4 max-w-sm text-base leading-relaxed text-base-content/70">
                  Cannot find your answer here? Send us a message and we will reply by email.
                </p>
                <Link to="/contact" className="btn btn-primary mt-6">
                  Contact us
                </Link>
              </div>
            </motion.div>

            {/* Accordion */}
            <motion.div
              variants={list}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
              className="space-y-3 lg:col-span-3"
            >
              {FAQS.map((f, i) => (
                <Item
                  key={f.q}
                  faq={f}
                  id={i}
                  open={openIndex === i}
                  onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}