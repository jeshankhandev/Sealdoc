import { NavLink } from "react-router";

// Small inline icons so you don't need an icon package.
// (Swap for react-icons / lucide-react if you already use one.)
const Icon = ({ d }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-5 w-5 shrink-0"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const NAV_ITEMS = [
  {
    label: "Dashboard",
    to: "/dashboard",
    end: true,
    icon: "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10",
  },
  {
    label: "All documents",
    to: "alldocuments",
    icon: "M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5",
  },
  {
    label: "Folders",
    to: "folders",
    icon: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z",
  },
  {
    label: "Favourites",
    to: "favourites",
    icon: "M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3z",
  },
  {
    label: "Recent",
    to: "recent",
    icon: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    label: "Trash",
    to: "trash",
    icon: "M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3",
  },
  {
    label: "Security centre",
    to: "security",
    icon: "M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zM9 12l2 2 4-4",
  },
  {
    label: "Settings",
    to: "/app/settings",
    icon: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
  },
];

export default function Sidebar({ usedGb = 2.4, totalGb = 5, onNavigate }) {
  const percent = Math.min(100, Math.round((usedGb / totalGb) * 100));

  return (
    <aside className="flex h-full w-64 flex-col bg-[#0F1B33] text-slate-300">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">
          SV
        </div>
        <span className="text-lg font-semibold text-white">SecureVault</span>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3">
        <ul className="menu w-full gap-1 p-0">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400",
                    isActive
                      ? "bg-blue-600 font-semibold text-white hover:bg-blue-600"
                      : "text-slate-300 hover:bg-white/10 hover:text-white",
                  ].join(" ")
                }
              >
                <Icon d={item.icon} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Storage usage */}
      <div className="border-t border-white/10 p-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span>Storage</span>
          <span>{percent}%</span>
        </div>
        <progress
          className={`progress h-2 w-full bg-white/15 ${
            percent >= 90 ? "progress-warning" : "progress-info"
          }`}
          value={usedGb}
          max={totalGb}
          aria-label="Storage used"
        />
        <p className="mt-2 text-xs text-slate-400">
          {usedGb} GB of {totalGb} GB used
        </p>
      </div>
    </aside>
  );
}
