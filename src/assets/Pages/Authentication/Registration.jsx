import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { motion, AnimatePresence, MotionConfig, useAnimationControls } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const BRAND = "Sealdoc";
const CURRENCY = "$";
const YEARLY_MONTHS = 10; // keep the same as Hero.jsx

// Keep these in step with the plans in Hero.jsx
const PLANS = [
  {
    id: "normal",
    name: "Normal",
    monthly: 0,
    storage: "5 GB",
    features: ["5 GB encrypted storage", "Files up to 100 MB", "Only you can open your files"],
  },
  {
    id: "silver",
    name: "Silver",
    monthly: 4,
    storage: "100 GB",
    features: ["100 GB encrypted storage", "Files up to 2 GB", "Share links that expire", "30-day file history", "Two-step login"],
  },
  {
    id: "premium",
    name: "Premium",
    monthly: 9,
    storage: "1 TB",
    features: ["1 TB encrypted storage", "Files up to 10 GB", "Password-protected share links", "1-year file history", "Recovery key and security alerts"],
  },
];

/* ------------------------------------------------------------------ */
/* Connect this to your backend. Resolve on success, or throw an Error */
/* with a readable message (for example "This email is already used"). */
/* Send it over HTTPS only.                                            */
/* ------------------------------------------------------------------ */
async function registerRequest(payload) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let message = "We could not create your account. Please try again.";
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      /* keep the default message */
    }
    throw new Error(message);
  }
  return res.json();
}

function priceText(plan, yearly) {
  if (plan.monthly === 0) return "Free";
  return yearly ? `${CURRENCY}${plan.monthly * YEARLY_MONTHS} per year` : `${CURRENCY}${plan.monthly} per month`;
}

// 0 to 4. Longer passwords with a mix of characters score higher.
function passwordScore(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}
const STRENGTH = [
  { label: "Enter a password", bar: "bg-base-300" },
  { label: "Weak", bar: "bg-error" },
  { label: "Fair", bar: "bg-warning" },
  { label: "Good", bar: "bg-info" },
  { label: "Strong", bar: "bg-success" },
];

function LockLogo({ className = "h-5 w-5" }) {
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
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function Eye({ off }) {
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
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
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

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE, delay: 0.15 + i * 0.08 },
  }),
};

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Registration() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const shake = useAnimationControls();

  // The pricing slider links here with ?plan=silver&billing=yearly
  const planFromUrl = PLANS.some((p) => p.id === params.get("plan")) ? params.get("plan") : "normal";

  const [planId, setPlanId] = useState(planFromUrl);
  const [yearly, setYearly] = useState(params.get("billing") === "yearly");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const plan = PLANS.find((p) => p.id === planId);
  const score = useMemo(() => passwordScore(password), [password]);

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = "Enter your full name.";
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email address, like name@example.com.";
    if (!password) next.password = "Create a password.";
    else if (password.length < 8) next.password = "Use at least 8 characters. 12 or more is better.";
    if (!confirm) next.confirm = "Type your password again.";
    else if (confirm !== password) next.confirm = "The two passwords do not match.";
    if (!agree) next.agree = "Please accept the terms and privacy policy to continue.";
    return next;
  };

  const failed = (next) => {
    setErrors(next);
    shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } });
    // Move focus to the first field that needs attention
    const first = ["name", "email", "password", "confirm", "agree"].find((k) => next[k]);
    if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const next = validate();
    if (Object.keys(next).length) return failed(next);

    setErrors({});
    setLoading(true);
    try {
      await registerRequest({
        name: name.trim(),
        email: email.trim(),
        password,
        plan: planId,
        billing: plan.monthly === 0 ? null : yearly ? "yearly" : "monthly",
      });
      navigate("/dashboard"); // change to the page people should see after sign-up
    } catch (err) {
      failed({ form: err.message || "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (key) => ["input input-bordered w-full", errors[key] ? "input-error" : ""].join(" ");
  const describe = (key) => (errors[key] ? `${key}-error` : undefined);

  return (
    <MotionConfig reducedMotion="user">
      <main className="grid min-h-screen lg:grid-cols-5">
        {/* Plan summary panel (hidden on small screens) */}
        <aside className="relative hidden overflow-hidden bg-neutral text-neutral-content lg:col-span-2 lg:block">
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
            transition={{ duration: 14, ease: "easeInOut", repeat: Infinity }}
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/25 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, -40, 0], y: [0, -30, 0] }}
            transition={{ duration: 17, ease: "easeInOut", repeat: Infinity }}
            className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-secondary/20 blur-3xl"
          />

          <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
            <Link to="/" className="inline-flex items-center gap-2" aria-label={`${BRAND} home`}>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-content">
                <LockLogo />
              </span>
              <span className="text-xl font-bold tracking-tight">{BRAND}</span>
            </Link>

            <div>
              <motion.h1
                custom={0}
                variants={rise}
                initial="hidden"
                animate="show"
                className="max-w-sm text-3xl font-bold leading-tight tracking-tight xl:text-4xl"
              >
                Start keeping your documents safe today.
              </motion.h1>

              {/* Selected plan: changes when the plan is changed in the form */}
              <motion.div custom={2} variants={rise} initial="hidden" animate="show" className="mt-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={plan.id + yearly}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } }}
                    exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
                    className="rounded-2xl border border-neutral-content/15 bg-neutral-content/5 p-6 backdrop-blur-sm"
                  >
                    <p className="text-sm text-neutral-content/60">Your plan</p>
                    <div className="mt-1 flex items-end justify-between gap-3">
                      <p className="text-2xl font-bold">{plan.name}</p>
                      <p className="pb-0.5 text-sm text-neutral-content/80">{priceText(plan, yearly)}</p>
                    </div>
                    <ul className="mt-5 space-y-2.5 text-sm text-neutral-content/80">
                      {plan.features.map((f) => (
                        <li key={f} className="flex gap-2.5">
                          <Check />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>

            <p className="text-xs text-neutral-content/50">
              © {new Date().getFullYear()} {BRAND}. All rights reserved.
            </p>
          </div>
        </aside>

        {/* Form panel */}
        <section className="relative flex items-start justify-center overflow-hidden bg-gradient-to-br from-primary/15 via-base-200 to-secondary/20 px-4 py-10 lg:col-span-3 lg:items-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
          />

          <div className="relative w-full max-w-lg">
            <div className="mb-6 flex items-center justify-between lg:justify-end">
              <Link to="/" className="inline-flex items-center gap-2 lg:hidden" aria-label={`${BRAND} home`}>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-content">
                  <LockLogo />
                </span>
                <span className="text-xl font-bold tracking-tight">{BRAND}</span>
              </Link>
              <Link to="/" className="btn btn-ghost btn-sm">
                Back to home
              </Link>
            </div>

            <motion.div animate={shake}>
              <motion.div
                variants={rise}
                initial="hidden"
                animate="show"
                className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-lg sm:p-8"
              >
                <h2 className="text-2xl font-bold tracking-tight">Create your {BRAND} account</h2>
                <p className="mt-1 text-sm text-base-content/70">It takes about a minute. Pick a plan and add your details.</p>

                <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
                  {errors.form && (
                    <div role="alert" className="alert alert-error alert-soft text-sm">
                      <span>{errors.form}</span>
                    </div>
                  )}

                  {/* Plan */}
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium">Choose a plan</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {PLANS.map((p) => (
                        <label key={p.id} className="cursor-pointer">
                          <input
                            type="radio"
                            name="plan"
                            value={p.id}
                            checked={planId === p.id}
                            onChange={() => setPlanId(p.id)}
                            className="peer sr-only"
                          />
                          <span className="block rounded-xl border border-base-300 px-3 py-2.5 text-center transition-colors duration-200 hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/10 peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                            <span className="block text-sm font-semibold">{p.name}</span>
                            <span className="block text-xs text-base-content/60">
                              {p.monthly === 0 ? "Free" : `${CURRENCY}${yearly ? p.monthly * YEARLY_MONTHS : p.monthly}/${yearly ? "yr" : "mo"}`}
                            </span>
                            <span className="block text-xs text-base-content/60">{p.storage}</span>
                          </span>
                        </label>
                      ))}
                    </div>

                    <AnimatePresence initial={false}>
                      {plan.monthly > 0 && (
                        <motion.label
                          key="billing"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE }}
                          className="flex cursor-pointer items-center justify-between gap-3 overflow-hidden pt-3 text-sm text-base-content/70"
                        >
                          <span>
                            Pay yearly
                            <span className="ml-1.5 text-success">
                              (save {CURRENCY}
                              {plan.monthly * (12 - YEARLY_MONTHS)} a year)
                            </span>
                          </span>
                          <input
                            type="checkbox"
                            className="toggle toggle-primary toggle-sm"
                            checked={yearly}
                            onChange={(e) => setYearly(e.target.checked)}
                          />
                        </motion.label>
                      )}
                    </AnimatePresence>
                  </fieldset>

                  {/* Name + email */}
                  <Field id="name" label="Full name" error={errors.name}>
                    <input
                      id="name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={describe("name")}
                      className={inputClass("name")}
                    />
                  </Field>

                  <Field id="email" label="Email" error={errors.email}>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={describe("email")}
                      className={inputClass("email")}
                    />
                  </Field>

                  {/* Password + strength */}
                  <Field id="password" label="Password" error={errors.password}>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={["password-strength", describe("password")].filter(Boolean).join(" ")}
                        className={inputClass("password") + " pr-12"}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                        aria-pressed={showPassword}
                        className="btn btn-ghost btn-circle btn-sm absolute right-2 top-1/2 -translate-y-1/2"
                      >
                        <Eye off={showPassword} />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="flex flex-1 gap-1.5" aria-hidden="true">
                        {[1, 2, 3, 4].map((n) => (
                          <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-base-300">
                            <motion.span
                              initial={false}
                              animate={{ scaleX: score >= n ? 1 : 0 }}
                              transition={{ duration: 0.3, ease: EASE }}
                              className={["block h-full origin-left", STRENGTH[score].bar].join(" ")}
                            />
                          </span>
                        ))}
                      </div>
                      <span id="password-strength" className="w-28 text-right text-xs text-base-content/70">
                        {STRENGTH[score].label}
                      </span>
                    </div>
                  </Field>

                  <Field id="confirm" label="Confirm password" error={errors.confirm}>
                    <input
                      id="confirm"
                      type={showPassword ? "text" : "password"}
                      name="confirm"
                      autoComplete="new-password"
                      placeholder="Type it again"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      aria-invalid={Boolean(errors.confirm)}
                      aria-describedby={describe("confirm")}
                      className={inputClass("confirm")}
                    />
                  </Field>

                  {/* Important notice */}
                  <p className="rounded-xl bg-base-200 px-4 py-3 text-sm leading-relaxed text-base-content/80">
                    Your password protects your files, and we do not keep a copy of your key. Write it down
                    somewhere safe. If you lose it, we may not be able to bring your files back.
                  </p>

                  {/* Terms */}
                  <div>
                    <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                      <input
                        id="agree"
                        type="checkbox"
                        className="checkbox checkbox-primary checkbox-sm mt-0.5"
                        checked={agree}
                        onChange={(e) => setAgree(e.target.checked)}
                        aria-invalid={Boolean(errors.agree)}
                        aria-describedby={describe("agree")}
                      />
                      <span>
                        I agree to the{" "}
                        <Link to="/terms" className="text-primary hover:underline">
                          Terms of use
                        </Link>{" "}
                        and the{" "}
                        <Link to="/privacy" className="text-primary hover:underline">
                          Privacy policy
                        </Link>
                        .
                      </span>
                    </label>
                    {errors.agree && (
                      <p id="agree-error" className="mt-1.5 text-sm text-error">
                        {errors.agree}
                      </p>
                    )}
                  </div>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileTap={{ scale: 0.98 }}
                    className="btn btn-primary w-full"
                  >
                    {loading ? (
                      <>
                        <span className="loading loading-spinner loading-sm" aria-hidden="true" />
                        Creating your account
                      </>
                    ) : plan.monthly === 0 ? (
                      "Create free account"
                    ) : (
                      `Create account with ${plan.name}`
                    )}
                  </motion.button>
                </form>

                <p className="mt-6 text-center text-sm text-base-content/70">
                  Already have an account?{" "}
                  <Link to="/login" className="font-semibold text-primary hover:underline">
                    Log in
                  </Link>
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}