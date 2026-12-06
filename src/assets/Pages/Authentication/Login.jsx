import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { motion, MotionConfig, useAnimationControls } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const BRAND = "Sealdoc";

/* ------------------------------------------------------------------ */
/* Connect this to your backend. It should resolve when login works    */
/* and throw an Error with a readable message when it does not.        */
/* Always send the password over HTTPS and never store it in the       */
/* browser yourself.                                                   */
/* ------------------------------------------------------------------ */
async function loginRequest({ email, password, remember }) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password, remember }),
  });
  if (!res.ok) {
    let message = "Email or password is not correct.";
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

export default function Login() {
  const navigate = useNavigate();
  const shake = useAnimationControls();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email address, like name@example.com.";
    if (!password) next.password = "Enter your password.";
    return next;
  };

  const failed = (next) => {
    setErrors(next);
    shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const next = validate();
    if (Object.keys(next).length) return failed(next);

    setErrors({});
    setLoading(true);
    try {
      await loginRequest({ email: email.trim(), password, remember });
      navigate("/dashboard"); // change to the page people should see after login
    } catch (err) {
      failed({ form: err.message || "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="grid min-h-screen lg:grid-cols-2">
        {/* Brand panel (hidden on small screens) */}
        <aside className="relative hidden overflow-hidden bg-neutral text-neutral-content lg:block">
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

          <div className="relative flex h-full flex-col justify-between p-12">
            <Link to="/" className="inline-flex items-center gap-2" aria-label={`${BRAND} home`}>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-content">
                <LockLogo />
              </span>
              <span className="text-xl font-bold tracking-tight">{BRAND}</span>
            </Link>

            <div>
              <motion.span
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3.2, ease: "easeInOut", repeat: Infinity }}
                className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-content shadow-lg shadow-primary/30"
              >
                <LockLogo className="h-7 w-7" />
              </motion.span>

              <motion.h1
                custom={0}
                variants={rise}
                initial="hidden"
                animate="show"
                className="max-w-md text-4xl font-bold leading-tight tracking-tight"
              >
                Welcome back. Your documents are right where you left them.
              </motion.h1>

              <motion.ul
                custom={2}
                variants={rise}
                initial="hidden"
                animate="show"
                className="mt-8 space-y-3 text-sm text-neutral-content/80"
              >
                {[
                  "Files are locked on your device before upload",
                  "Only you can open what you store",
                  "Turn on two-step login for extra protection",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <Check />
                    {t}
                  </li>
                ))}
              </motion.ul>
            </div>

            <p className="text-xs text-neutral-content/50">
              © {new Date().getFullYear()} {BRAND}. All rights reserved.
            </p>
          </div>
        </aside>

        {/* Form panel */}
        <section className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/15 via-base-200 to-secondary/20 px-4 py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
          />

          <div className="relative w-full max-w-md">
            {/* Mobile logo + back link */}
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
                <h2 className="text-2xl font-bold tracking-tight">Log in to {BRAND}</h2>
                <p className="mt-1 text-sm text-base-content/70">Enter your email and password to open your files.</p>

                <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
                  {errors.form && (
                    <div role="alert" className="alert alert-error alert-soft text-sm">
                      <span>{errors.form}</span>
                    </div>
                  )}

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                      Email
                    </label>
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
                      aria-describedby={errors.email ? "email-error" : undefined}
                      className={["input input-bordered w-full", errors.email ? "input-error" : ""].join(" ")}
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-1.5 text-sm text-error">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Password */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label htmlFor="password" className="text-sm font-medium">
                        Password
                      </label>
                      <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoComplete="current-password"
                        placeholder="Your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={errors.password ? "password-error" : undefined}
                        className={["input input-bordered w-full pr-12", errors.password ? "input-error" : ""].join(" ")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        className="btn btn-ghost btn-circle btn-sm absolute right-2 top-1/2 -translate-y-1/2"
                      >
                        <Eye off={showPassword} />
                      </button>
                    </div>
                    {errors.password && (
                      <p id="password-error" className="mt-1.5 text-sm text-error">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Remember */}
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-primary checkbox-sm"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    Keep me logged in on this device
                  </label>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileTap={{ scale: 0.98 }}
                    className="btn btn-primary w-full"
                  >
                    {loading ? (
                      <>
                        <span className="loading loading-spinner loading-sm" aria-hidden="true" />
                        Logging in
                      </>
                    ) : (
                      "Log in"
                    )}
                  </motion.button>
                </form>

                <p className="mt-6 text-center text-sm text-base-content/70">
                  New to {BRAND}?{" "}
                  <Link to="/register" className="font-semibold text-primary hover:underline">
                    Create a free account
                  </Link>
                </p>
              </motion.div>
            </motion.div>

            <p className="mt-6 text-center text-xs text-base-content/60">
              Use a password you do not use anywhere else.
            </p>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}