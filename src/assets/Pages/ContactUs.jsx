import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// ---- Edit these to your real details ----
const SUPPORT_EMAIL = "support@example.com"; // placeholder: replace with your real address
const REPLY_TIME = "within 2 business days"; // only promise what your team can keep

const TOPICS = [
  "General question",
  "Account or login",
  "Billing and plans",
  "Report a problem",
  "Security concern",
  "Other",
];

const FAQ = [
  {
    q: "I lost my recovery key. Can you get my files back?",
    a: "Your files are encrypted on your device, so we cannot open them for you. Write to us and we will explain your options, but if every key is lost, the files may not be recoverable.",
  },
  {
    q: "Can your team see my documents?",
    a: "No. Each file is locked on your own device before it is uploaded, and what we store is unreadable to us.",
  },
  {
    q: "How do I report a security problem?",
    a: "Choose “Security concern” in the form and describe what you noticed. Do not include passwords, keys or private files in the message.",
  },
];

const MAX_MESSAGE = 1000;
const MIN_MESSAGE = 20;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY = { name: "", email: "", topic: "", message: "", website: "" }; // `website` is a hidden spam trap

const validate = (v) => {
  const e = {};
  if (!v.name.trim()) e.name = "Please enter your name.";
  if (!v.email.trim()) e.email = "Please enter your email.";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "That email does not look right.";
  if (!v.topic) e.topic = "Please choose a topic.";
  if (v.message.trim().length < MIN_MESSAGE) e.message = `Please write at least ${MIN_MESSAGE} characters.`;
  return e;
};

// TODO: connect to your backend, e.g.
// const res = await fetch("/api/contact", { method: "POST", headers: {...}, body: JSON.stringify(payload) });
// if (!res.ok) throw new Error("Failed");
const sendMessage = async () => {
  await new Promise((resolve) => setTimeout(resolve, 800)); // demo delay only
};

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE, delay: i * 0.1 } }),
};

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-error">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-base-content/60">{hint}</p>
      )}
    </div>
  );
}

export default function ContactUs() {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const errors = validate(values);
  const show = (name) => (touched[name] ? errors[name] : undefined);

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange,
    onBlur,
    "aria-invalid": show(name) ? "true" : undefined,
    "aria-describedby": show(name) ? `${name}-error` : undefined,
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    setTouched({ name: true, email: true, topic: true, message: true });
    if (Object.keys(errors).length > 0) return;

    // A real person never fills the hidden field. Pretend it worked and skip sending.
    if (values.website) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      await sendMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        topic: values.topic,
        message: values.message.trim(),
      });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setTouched({});
    setStatus("idle");
  };

  const inputClass = (name) =>
    `w-full ${show(name) ? "input-error select-error textarea-error" : ""}`;

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="contact"
        className="relative overflow-hidden bg-gradient-to-br from-primary/15 via-base-200 to-secondary/20"
      >
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          {/* Heading */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            className="max-w-2xl"
          >
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Contact us</h1>
            <p className="mt-4 text-base leading-relaxed text-base-content/70">
              Have a question, a problem or feedback? Send us a message and we will reply {REPLY_TIME}.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-6 sm:mt-12 lg:grid-cols-5">
            {/* FORM */}
            <motion.div
              variants={reveal}
              custom={1}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
              className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6 lg:col-span-3 lg:p-8"
            >
              {status === "sent" ? (
                <div className="py-8 text-center" role="status">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success/15 text-2xl text-success">
                    ✓
                  </div>
                  <h2 className="mt-4 text-xl font-bold">Message sent</h2>
                  <p className="mt-2 text-sm text-base-content/70">
                    Thank you. We will reply to {values.email.trim() || "your email"} {REPLY_TIME}.
                  </p>
                  <button type="button" onClick={reset} className="btn btn-outline btn-sm mt-6">
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="space-y-5">
                  {/* Security reminder */}
                  <div role="note" className="alert alert-info items-start text-sm">
                    <span>
                      Never send your password, vault passphrase or recovery key in this form. We will not
                      ask for them.
                    </span>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="name" label="Your name" error={show("name")}>
                      <input
                        type="text"
                        autoComplete="name"
                        className={`input input-bordered ${inputClass("name")}`}
                        {...fieldProps("name")}
                      />
                    </Field>

                    <Field id="email" label="Email" error={show("email")}>
                      <input
                        type="email"
                        autoComplete="email"
                        className={`input input-bordered ${inputClass("email")}`}
                        {...fieldProps("email")}
                      />
                    </Field>
                  </div>

                  <Field id="topic" label="Topic" error={show("topic")}>
                    <select className={`select select-bordered ${inputClass("topic")}`} {...fieldProps("topic")}>
                      <option value="" disabled>
                        Choose a topic
                      </option>
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field
                    id="message"
                    label="Message"
                    error={show("message")}
                    hint={`${values.message.length} / ${MAX_MESSAGE}`}
                  >
                    <textarea
                      rows={6}
                      maxLength={MAX_MESSAGE}
                      className={`textarea textarea-bordered ${inputClass("message")}`}
                      placeholder="Tell us what you need help with."
                      {...fieldProps("message")}
                    />
                  </Field>

                  {/* Spam trap: hidden from people and screen readers */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website">Leave this field empty</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={onChange}
                    />
                  </div>

                  {status === "error" && (
                    <div role="alert" className="alert alert-error text-sm">
                      <span>We could not send your message. Please try again, or email us at {SUPPORT_EMAIL}.</span>
                    </div>
                  )}

                  <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full sm:w-auto sm:px-10">
                    {status === "sending" ? (
                      <>
                        <span className="loading loading-spinner loading-sm" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      "Send message"
                    )}
                  </button>
                </form>
              )}
            </motion.div>

            {/* SIDE INFO */}
            <div className="space-y-4 lg:col-span-2">
              <motion.div
                variants={reveal}
                custom={2}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6"
              >
                <h2 className="text-base font-semibold">Prefer email?</h2>
                <p className="mt-2 text-sm text-base-content/70">Write to us directly:</p>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="link link-primary mt-1 inline-block break-all text-sm font-medium">
                  {SUPPORT_EMAIL}
                </a>
                <p className="mt-3 text-xs text-base-content/60">Replies usually come {REPLY_TIME}.</p>
              </motion.div>

              <motion.div
                variants={reveal}
                custom={3}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6"
              >
                <h2 className="text-base font-semibold">Quick answers</h2>
                <div className="mt-3 space-y-2">
                  {FAQ.map((f) => (
                    <details key={f.q} className="collapse collapse-arrow rounded-xl border border-base-300 bg-base-200">
                      <summary className="collapse-title min-h-0 py-3 text-sm font-medium">{f.q}</summary>
                      <div className="collapse-content text-sm leading-relaxed text-base-content/70">{f.a}</div>
                    </details>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}