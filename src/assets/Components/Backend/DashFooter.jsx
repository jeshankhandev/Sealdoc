import { Link } from "react-router";

const LINKS = [
  { label: "Help", to: "/help" },
  { label: "Privacy", to: "/privacy" },
  { label: "Terms", to: "/terms" },
];

export default function DashFooter({ vaultUnlocked = true, version = "1.0" }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-[#0F1B33] px-6 py-3 text-xs text-slate-500">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {/* Security status (green is used only for security success states) */}
        <div className="flex items-center gap-2">
          <span
            className={`badge badge-sm gap-1 border-0 font-semibold ${
              vaultUnlocked
                ? "bg-green-100 text-green-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d={vaultUnlocked ? "M8 11V7a4 4 0 017.5-2" : "M8 11V7a4 4 0 018 0v4"} />
            </svg>
            {vaultUnlocked ? "Vault unlocked" : "Vault locked"}
          </span>
          <span>Files are encrypted on this device before upload.</span>
        </div>

        {/* Links + copyright */}
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-blue-600 hover:underline">
              {l.label}
            </Link>
          ))}
          <span className="text-slate-400">
            © {year} SecureVault · v{version}
          </span>
        </nav>
      </div>
    </footer>
  );
}