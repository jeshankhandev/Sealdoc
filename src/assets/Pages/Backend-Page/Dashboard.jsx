import React from "react";

// ---- Sample data (replace with your API data later) ----
const USER_NAME = "Jeshan";

const STORAGE = { usedGb: 2.4, totalGb: 5 };

const CATEGORIES = [
  { name: "Personal ID", files: 14 },
  { name: "Office", files: 32 },
  { name: "Education", files: 21 },
  { name: "Receipts", files: 47 },
  { name: "Other", files: 14 },
];

const RECENT = [
  { name: "passport.pdf", type: "PDF", updated: "Today" },
  { name: "degree-certificate.pdf", type: "PDF", updated: "Yesterday" },
  { name: "laptop-warranty.jpg", type: "Image", updated: "3 Dec" },
  { name: "employment-contract.pdf", type: "PDF", updated: "1 Dec" },
];

const SECURITY = [
  { label: "Vault unlocked", ok: true },
  { label: "2FA enabled", ok: true },
  { label: "Recovery key confirmed", ok: true },
  { label: "Restore test due", ok: false },
];

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

// Theme: navy page (#0F1B33), lighter navy cards, soft white borders
const CARD = "rounded-xl border border-white/20 bg-[#16284A] p-4 shadow-sm";

const Dashboard = ({ userName = USER_NAME, onUpload }) => {
  const { usedGb, totalGb } = STORAGE;
  const totalFiles = CATEGORIES.reduce((sum, c) => sum + c.files, 0);

  return (
    <div className="space-y-6 text-white">
      {/* Greeting + upload button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {getGreeting()}, {userName}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Your vault is unlocked. Files are encrypted on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={onUpload}
          className="btn h-12 min-h-0 border-0 bg-blue-600 px-8 text-white hover:bg-blue-500 sm:w-64"
        >
          Upload document
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className={CARD}>
          <p className="text-xs text-slate-300">Total files</p>
          <p className="mt-2 text-3xl font-bold">{totalFiles}</p>
        </div>

        <div className={CARD}>
          <p className="text-xs text-slate-300">Storage</p>
          <p className="mt-2 text-xl font-bold">
            {usedGb} of {totalGb} GB
          </p>
          <progress
            className="progress progress-info mt-3 h-2 w-full bg-white/20"
            value={usedGb}
            max={totalGb}
            aria-label="Storage used"
          />
        </div>

        <div className={CARD}>
          <p className="text-xs text-slate-300">Uploaded this week</p>
          <p className="mt-2 text-3xl font-bold">6</p>
        </div>

        <div className={CARD}>
          <p className="text-xs text-slate-300">Security status</p>
          <span className="badge mt-2 border-0 bg-green-500/20 px-3 font-semibold text-green-300">
            Protected
          </span>
          <p className="mt-2 text-xs text-slate-300">2FA on · Recovery confirmed</p>
        </div>
      </div>

      {/* Categories */}
      <section>
        <h2 className="mb-3 text-base font-semibold">Categories</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => (
            <button
              key={c.name}
              type="button"
              className="rounded-xl border border-white/20 bg-[#16284A] p-3 text-left shadow-sm transition hover:border-blue-400 hover:bg-[#1B3159] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              <p className="text-sm font-semibold">{c.name}</p>
              <p className="mt-1 text-xs text-slate-300">{c.files} files</p>
            </button>
          ))}
        </div>
      </section>

      {/* Recent documents + Vault security */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="mb-3 text-base font-semibold">Recent documents</h2>
          <div className="overflow-x-auto rounded-xl border border-white/20 bg-[#16284A] shadow-sm">
            <table className="table table-sm text-white">
              <thead>
                <tr className="border-b border-white/20 bg-[#1E3358] text-xs text-slate-300">
                  <th>Name</th>
                  <th>Type</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {RECENT.map((d) => (
                  <tr key={d.name} className="border-b border-white/10 hover:bg-[#1B3159]">
                    <td className="font-medium">{d.name}</td>
                    <td className="text-slate-300">{d.type}</td>
                    <td className="text-slate-300">{d.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          {/* spacer so the card lines up with the table, not its heading */}
          <div className="mb-3 hidden h-6 lg:block" aria-hidden="true" />
          <div className={CARD}>
            <h3 className="mb-3 text-sm font-semibold">Vault security</h3>
            <ul className="space-y-2 text-sm">
              {SECURITY.map((s) => (
                <li
                  key={s.label}
                  className={`flex items-center gap-2 ${s.ok ? "text-green-400" : "text-amber-400"}`}
                >
                  <span aria-hidden="true">{s.ok ? "✓" : "!"}</span>
                  {s.label}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;