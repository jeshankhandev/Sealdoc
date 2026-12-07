import React, { useMemo, useState } from "react";

// ---- Sample data (replace with your API data later) ----
const INITIAL_PROFILE = {
  name: "Jeshan",
  email: "jeshan@example.com",
  emailVerified: true,
  language: "English",
};

const INITIAL_NOTIFICATIONS = [
  { key: "securityAlerts", label: "Security alerts", hint: "New sign-ins and password changes", on: true },
  { key: "uploadFailures", label: "Upload failures", hint: "When a file could not be saved", on: true },
  { key: "productUpdates", label: "Product updates", hint: "News about new features", on: false },
];

const INITIAL_DEVICES = [
  { id: 1, device: "Laptop", browser: "Chrome", lastSeen: "Now", current: true },
  { id: 2, device: "Phone", browser: "Safari", lastSeen: "2 hours ago", current: false },
  { id: 3, device: "Office PC", browser: "Edge", lastSeen: "3 days ago", current: false },
];

const TABS = ["Profile", "Password", "Devices", "Notifications", "Data export"];

// Theme: navy page, lighter navy cards, soft white borders
const CARD = "rounded-xl border border-white/20 bg-[#16284A] p-5 shadow-sm";
const LABEL = "mb-1 block text-xs font-semibold text-slate-300";
const INPUT =
  "input w-full border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-blue-400";
const BTN_PRIMARY = "btn border-0 bg-blue-600 text-white hover:bg-blue-500 disabled:bg-slate-600 disabled:text-slate-400";
const BTN_GHOST = "btn border-white/20 bg-transparent text-white hover:bg-white/10";

// Password strength: 0-4
const strengthOf = (pw) => {
  let score = 0;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
};
const STRENGTH_LABEL = ["Too weak", "Weak", "Okay", "Good", "Strong"];
const STRENGTH_COLOR = ["bg-white/20", "bg-red-500", "bg-amber-500", "bg-green-500", "bg-green-500"];

const Toggle = ({ on, onChange, label }) => (
  <input
    type="checkbox"
    role="switch"
    className="toggle toggle-primary"
    checked={on}
    onChange={onChange}
    aria-label={label}
  />
);

const Settings = () => {
  const [tab, setTab] = useState("Profile");
  const [toast, setToast] = useState("");

  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [devices, setDevices] = useState(INITIAL_DEVICES);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");

  const [exportRequested, setExportRequested] = useState(false);

  // Delete account dialog
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const strength = useMemo(() => strengthOf(pw.next), [pw.next]);

  // ---- Actions (replace with your API calls) ----
  const saveProfile = (e) => {
    e.preventDefault();
    if (!profile.name.trim()) return showToast("Please enter your name.");
    showToast("Profile saved.");
  };

  const changePassword = (e) => {
    e.preventDefault();
    if (!pw.current) return setPwError("Enter your current password.");
    if (pw.next.length < 12) return setPwError("Use at least 12 characters.");
    if (pw.next !== pw.confirm) return setPwError("New passwords do not match.");
    setPwError("");
    setPw({ current: "", next: "", confirm: "" });
    showToast("Password changed. Other devices will be signed out.");
  };

  const toggleNotification = (key) =>
    setNotifications((prev) => prev.map((n) => (n.key === key ? { ...n, on: !n.on } : n)));

  const revokeDevice = (id) => {
    setDevices((prev) => prev.filter((d) => d.id !== id));
    showToast("Device signed out.");
  };

  const requestExport = () => {
    setExportRequested(true);
    showToast("Export requested. We will email you when it is ready.");
  };

  const deleteAccount = () => {
    if (deleteText !== "DELETE") return;
    setDeleteOpen(false);
    setDeleteText("");
    showToast("Account deletion requested.");
  };

  return (
    <div className="space-y-5 text-white">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-slate-300">Manage your profile, security and privacy.</p>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Settings sections" className="flex gap-1 overflow-x-auto border-b border-white/20">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === t
                ? "border-blue-500 text-blue-300"
                : "border-transparent text-slate-300 hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* PROFILE */}
      {tab === "Profile" && (
        <div className="grid gap-4 xl:grid-cols-3">
          <form onSubmit={saveProfile} className={`${CARD} space-y-4 xl:col-span-2`}>
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-blue-600 text-xl font-bold">
                {profile.name.trim().charAt(0).toUpperCase() || "?"}
              </div>
              <button type="button" className={`${BTN_GHOST} btn-sm`}>Change photo</button>
            </div>

            <div>
              <label htmlFor="name" className={LABEL}>Full name</label>
              <input
                id="name"
                className={INPUT}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="email" className={LABEL}>Email</label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  className={`${INPUT} pr-24`}
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value, emailVerified: false })}
                />
                <span
                  className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    profile.emailVerified ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {profile.emailVerified ? "Verified" : "Unverified"}
                </span>
              </div>
              {!profile.emailVerified && (
                <p className="mt-1 text-xs text-amber-300">We will send a link to confirm your new email.</p>
              )}
            </div>

            <div>
              <label htmlFor="language" className={LABEL}>Language</label>
              <select
                id="language"
                className={`select ${INPUT}`}
                value={profile.language}
                onChange={(e) => setProfile({ ...profile, language: e.target.value })}
              >
                <option>English</option>
                <option>বাংলা</option>
              </select>
            </div>

            <button type="submit" className={BTN_PRIMARY}>Save changes</button>
          </form>

          {/* Danger zone */}
          <div className="h-fit rounded-xl border border-red-400/50 bg-[#16284A] p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-red-300">Danger zone</h2>
            <p className="mt-2 text-sm text-slate-300">
              Delete your account and all encrypted files. This cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="btn btn-sm mt-4 border border-red-400 bg-transparent text-red-300 hover:border-red-500 hover:bg-red-600 hover:text-white"
            >
              Delete account…
            </button>
          </div>
        </div>
      )}

      {/* PASSWORD */}
      {tab === "Password" && (
        <form onSubmit={changePassword} className={`${CARD} max-w-xl space-y-4`}>
          <div className="rounded-lg border border-blue-400/40 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">
            Changing your account password does not change your vault passphrase or recovery key.
          </div>

          <div>
            <label htmlFor="pw-current" className={LABEL}>Current password</label>
            <input
              id="pw-current"
              type="password"
              autoComplete="current-password"
              className={INPUT}
              value={pw.current}
              onChange={(e) => setPw({ ...pw, current: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="pw-next" className={LABEL}>New password</label>
            <input
              id="pw-next"
              type="password"
              autoComplete="new-password"
              className={INPUT}
              value={pw.next}
              onChange={(e) => setPw({ ...pw, next: e.target.value })}
            />
            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <span
                  key={n}
                  className={`h-1.5 flex-1 rounded-full ${pw.next && n <= strength ? STRENGTH_COLOR[strength] : "bg-white/20"}`}
                />
              ))}
            </div>
            <p className="mt-1 text-xs text-slate-300">
              {pw.next ? `Strength: ${STRENGTH_LABEL[strength]}` : "Use 12+ characters with a mix of letters, numbers and symbols."}
            </p>
          </div>

          <div>
            <label htmlFor="pw-confirm" className={LABEL}>Confirm new password</label>
            <input
              id="pw-confirm"
              type="password"
              autoComplete="new-password"
              className={INPUT}
              value={pw.confirm}
              onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
            />
          </div>

          {pwError && <p className="text-sm text-red-300" role="alert">{pwError}</p>}

          <button type="submit" className={BTN_PRIMARY}>Update password</button>
        </form>
      )}

      {/* DEVICES */}
      {tab === "Devices" && (
        <div className={`${CARD} space-y-3`}>
          <h2 className="text-sm font-semibold">Signed-in devices</h2>
          <ul className="divide-y divide-white/10">
            {devices.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold">
                    {d.device} <span className="font-normal text-slate-300">· {d.browser}</span>
                  </p>
                  <p className="text-xs text-slate-300">Last seen {d.lastSeen}</p>
                </div>
                {d.current ? (
                  <span className="rounded-full bg-green-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-green-300">
                    This device
                  </span>
                ) : (
                  <button type="button" onClick={() => revokeDevice(d.id)} className="font-semibold text-red-300 hover:text-red-200">
                    Sign out
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-300">For full session details, open the Security centre.</p>
        </div>
      )}

      {/* NOTIFICATIONS */}
      {tab === "Notifications" && (
        <div className={`${CARD} max-w-xl`}>
          <ul className="divide-y divide-white/10">
            {notifications.map((n) => (
              <li key={n.key} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-semibold">{n.label}</p>
                  <p className="text-xs text-slate-300">{n.hint}</p>
                </div>
                <Toggle on={n.on} onChange={() => toggleNotification(n.key)} label={n.label} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-300">Emails never include document names.</p>
        </div>
      )}

      {/* DATA EXPORT */}
      {tab === "Data export" && (
        <div className={`${CARD} max-w-xl space-y-3`}>
          <h2 className="text-sm font-semibold">Export your data</h2>
          <p className="text-sm text-slate-300">
            Request a download of your files and account details. Your files stay encrypted, so keep your
            recovery key safe to open them later.
          </p>
          <button type="button" onClick={requestExport} disabled={exportRequested} className={BTN_PRIMARY}>
            {exportRequested ? "Export requested" : "Request export"}
          </button>
        </div>
      )}

      {/* Delete account dialog */}
      {deleteOpen && (
        <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <div className="modal-box border border-white/20 bg-[#16284A] text-white">
            <h3 id="delete-title" className="text-lg font-bold text-red-300">Delete your account?</h3>
            <p className="mt-3 text-sm text-slate-200">
              All your encrypted files and account data will be permanently deleted. This cannot be undone.
            </p>
            <p className="mt-2 text-xs text-slate-300">
              Copies may remain in backups until their retention period ends.
            </p>

            <label htmlFor="delete-confirm" className={`${LABEL} mt-4`}>Type DELETE to confirm</label>
            <input
              id="delete-confirm"
              autoFocus
              className={INPUT}
              placeholder="DELETE"
              value={deleteText}
              onChange={(e) => setDeleteText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && deleteAccount()}
            />

            <div className="modal-action">
              <button type="button" onClick={() => { setDeleteOpen(false); setDeleteText(""); }} className={BTN_GHOST}>
                Cancel
              </button>
              <button
                type="button"
                onClick={deleteAccount}
                disabled={deleteText !== "DELETE"}
                className="btn border-0 bg-red-600 text-white hover:bg-red-500 disabled:bg-slate-600 disabled:text-slate-400"
              >
                Delete account
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            className="modal-backdrop"
            onClick={() => { setDeleteOpen(false); setDeleteText(""); }}
          />
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast toast-end z-50" role="status">
          <div className="alert border border-white/20 bg-[#16284A] text-sm text-white">
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;