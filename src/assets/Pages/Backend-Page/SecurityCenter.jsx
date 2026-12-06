import React, { useMemo, useState } from "react";

// ---- Sample data (replace with your API data later) ----
const INITIAL_SESSIONS = [
  { id: 1, device: "Laptop", browser: "Chrome", place: "Sylhet, BD", lastSeen: "Now", current: true },
  { id: 2, device: "Phone", browser: "Safari", place: "Dhaka, BD", lastSeen: "2 hours ago", current: false },
  { id: 3, device: "Office PC", browser: "Edge", place: "Dhaka, BD", lastSeen: "3 days ago", current: false },
];

const INITIAL_EVENTS = [
  { id: 1, label: "Sign in", time: "Today 09:10" },
  { id: 2, label: "Document downloaded", time: "Today 14:02" },
  { id: 3, label: "Password changed", time: "1 Dec" },
  { id: 4, label: "New device added", time: "28 Nov" },
];

const INITIAL_STATUS = {
  twoFactor: true,
  recoveryConfirmed: true,
  recoveryTested: false, // "Recovery test due"
  backupVerified: true,
  strongPassword: true,
  httpsOnly: true,
};

// Theme: navy page, lighter navy cards, soft white borders
const CARD = "rounded-xl border border-white/20 bg-[#16284A] shadow-sm";

// Green is used only for good security states, amber for things that need attention
const Badge = ({ ok, children }) => (
  <span
    className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
      ok ? "bg-green-500/20 text-green-300" : "bg-amber-500/20 text-amber-300"
    }`}
  >
    {children}
  </span>
);

const SecurityCenter = () => {
  const [status, setStatus] = useState(INITIAL_STATUS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [events, setEvents] = useState(INITIAL_EVENTS);
  // confirm: null | { ids: number[], label: string }
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState("");

  const otherSessions = sessions.filter((s) => !s.current);

  const cards = [
    { title: "Two-factor", ok: status.twoFactor, text: status.twoFactor ? "On" : "Off" },
    { title: "Recovery key", ok: status.recoveryConfirmed, text: status.recoveryConfirmed ? "Confirmed" : "Not confirmed" },
    { title: "Recovery test", ok: status.recoveryTested, text: status.recoveryTested ? "Passed" : "Due" },
    { title: "Latest backup", ok: status.backupVerified, text: status.backupVerified ? "Verified" : "Needs attention" },
  ];

  const checklist = useMemo(
    () => [
      { label: "Strong password", ok: status.strongPassword },
      { label: "2FA enabled", ok: status.twoFactor },
      { label: "Test lost-device recovery", ok: status.recoveryTested },
      { label: "HTTPS sessions only", ok: status.httpsOnly },
    ],
    [status]
  );

  const score = checklist.filter((c) => c.ok).length;

  // ---- Actions (replace with your API calls) ----
  const askRevoke = (ids, label) => setConfirm({ ids, label });

  const doRevoke = () => {
    setSessions((prev) => prev.filter((s) => !confirm.ids.includes(s.id)));
    setEvents((prev) => [
      { id: Date.now(), label: confirm.ids.length > 1 ? "Other sessions revoked" : "Session revoked", time: "Just now" },
      ...prev,
    ]);
    setToast(confirm.ids.length > 1 ? "All other sessions were signed out." : `${confirm.label} was signed out.`);
    setConfirm(null);
    setTimeout(() => setToast(""), 4000);
  };

  return (
    <div className="space-y-5 text-white">
      {/* Title */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Security centre</h1>
          <p className="mt-1 text-sm text-slate-300">
            Check your protection, devices and recent account activity.
          </p>
        </div>
        <Badge ok={score === checklist.length}>
          {score} of {checklist.length} checks passed
        </Badge>
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.title} className={`${CARD} p-4`}>
            <p className="text-xs text-slate-300">{c.title}</p>
            <div className="mt-3">
              <Badge ok={c.ok}>{c.text}</Badge>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Active sessions */}
        <section className={`${CARD} min-w-0 p-4 xl:col-span-2`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Active sessions</h2>
            {otherSessions.length > 0 && (
              <button
                type="button"
                onClick={() => askRevoke(otherSessions.map((s) => s.id), "Other sessions")}
                className="btn btn-xs h-8 min-h-0 border border-red-400 bg-transparent px-3 text-red-300 hover:border-red-500 hover:bg-red-600 hover:text-white"
              >
                Sign out all other sessions
              </button>
            )}
          </div>

          <div className="overflow-x-auto rounded-lg border border-white/10">
            <table className="table table-sm text-white">
              <thead>
                <tr className="border-b border-white/20 bg-[#1E3358] text-xs text-slate-300">
                  <th>Device</th>
                  <th>Browser</th>
                  <th>Location</th>
                  <th>Last seen</th>
                  <th className="text-right" />
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id} className="border-b border-white/10 hover:bg-[#1B3159]">
                    <td className="font-medium">
                      {s.device}
                      {s.current && <span className="ml-1 text-xs font-normal text-slate-300">(this device)</span>}
                    </td>
                    <td className="text-slate-300">{s.browser}</td>
                    <td className="text-slate-300">{s.place}</td>
                    <td className="whitespace-nowrap text-slate-300">{s.lastSeen}</td>
                    <td className="text-right">
                      {s.current ? (
                        <span className="rounded-full bg-green-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-green-300">
                          Current
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => askRevoke([s.id], `${s.device} (${s.browser})`)}
                          className="text-sm font-semibold text-red-300 hover:text-red-200"
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-300">
            Location is approximate. If you don't recognise a session, revoke it and change your password.
          </p>
        </section>

        {/* Recent events */}
        <section className={`${CARD} p-4`}>
          <h2 className="mb-3 text-sm font-semibold">Recent events</h2>
          <ul className="divide-y divide-white/10 text-sm">
            {events.slice(0, 6).map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-2.5">
                <span>{e.label}</span>
                <span className="shrink-0 text-xs text-slate-300">{e.time}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Security checklist */}
      <section className={`${CARD} p-4`}>
        <h2 className="mb-3 text-sm font-semibold">Security checklist</h2>
        <ul className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {checklist.map((c) => (
            <li key={c.label} className={`flex items-center gap-2 ${c.ok ? "text-green-400" : "text-amber-400"}`}>
              <span aria-hidden="true" className="font-bold">{c.ok ? "✓" : "!"}</span>
              <span>{c.label}</span>
            </li>
          ))}
        </ul>

        {!status.recoveryTested && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm">
            <p className="text-amber-100">
              Test your recovery on a clean browser so you know it works before you need it.
            </p>
            {/* Replace with a link to your recovery test flow */}
            <button
              type="button"
              onClick={() => setStatus((s) => ({ ...s, recoveryTested: true }))}
              className="btn btn-sm border-0 bg-blue-600 text-white hover:bg-blue-500"
            >
              Mark test as done
            </button>
          </div>
        )}
      </section>

      {/* Revoke confirmation */}
      {confirm && (
        <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="revoke-title">
          <div className="modal-box border border-white/20 bg-[#16284A] text-white">
            <h3 id="revoke-title" className="text-lg font-bold">
              {confirm.ids.length > 1 ? "Sign out all other sessions?" : "Revoke this session?"}
            </h3>
            <p className="mt-3 text-sm text-slate-200">
              {confirm.ids.length > 1
                ? "Every device except this one will be signed out and will need to sign in again."
                : `${confirm.label} will be signed out and will need to sign in again.`}
            </p>
            <div className="modal-action">
              <button type="button" onClick={() => setConfirm(null)} className="btn border-white/20 bg-transparent text-white hover:bg-white/10">
                Cancel
              </button>
              <button type="button" onClick={doRevoke} className="btn border-0 bg-red-600 text-white hover:bg-red-500">
                {confirm.ids.length > 1 ? "Sign out all" : "Revoke"}
              </button>
            </div>
          </div>
          <button type="button" aria-label="Close dialog" className="modal-backdrop" onClick={() => setConfirm(null)} />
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

export default SecurityCenter;