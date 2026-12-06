import React, { useMemo, useState } from "react";

// ---- Sample data (replace with your API data later) ----
// `hoursAgo` is only used here to make demo timestamps; your API should send a real date.
const hours = (n) => Date.now() - n * 3600 * 1000;

const INITIAL_ITEMS = [
  { id: 1, name: "passport.pdf", type: "PDF", folder: "Identity", size: 1.2e6, activity: "Downloaded", at: hours(1), fav: true },
  { id: 2, name: "degree-certificate.pdf", type: "PDF", folder: "Certificates", size: 840e3, activity: "Opened", at: hours(3), fav: false },
  { id: 3, name: "laptop-warranty.jpg", type: "Image", folder: "Warranties", size: 2.1e6, activity: "Uploaded", at: hours(5), fav: false },
  { id: 4, name: "employment-contract.pdf", type: "PDF", folder: "Contracts", size: 3.4e6, activity: "Opened", at: hours(27), fav: true },
  { id: 5, name: "transcript-2024.pdf", type: "PDF", folder: "Transcripts", size: 610e3, activity: "Downloaded", at: hours(30) },
  { id: 6, name: "electric-bill-nov.pdf", type: "PDF", folder: "Bills", size: 220e3, activity: "Uploaded", at: hours(24 * 3 + 2), fav: false },
  { id: 7, name: "nid-card-front.png", type: "Image", folder: "Identity", size: 1.6e6, activity: "Opened", at: hours(24 * 5), fav: true },
  { id: 8, name: "offer-letter.pdf", type: "PDF", folder: "Letters", size: 390e3, activity: "Opened", at: hours(24 * 12), fav: false },
  { id: 9, name: "driving-licence.pdf", type: "PDF", folder: "Identity", size: 900e3, activity: "Downloaded", at: hours(24 * 20), fav: false },
  { id: 10, name: "meeting-notes.pdf", type: "PDF", folder: "Letters", size: 150e3, activity: "Uploaded", at: hours(24 * 40), fav: false },
];

const ACTIVITIES = ["All", "Uploaded", "Opened", "Downloaded"];

const RANGES = {
  7: "Last 7 days",
  30: "Last 30 days",
  0: "All time",
};

const GROUP_ORDER = ["Today", "Yesterday", "Earlier this week", "Older"];

// ---- Helpers ----
const formatSize = (bytes) =>
  bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} KB`;

const startOfDay = (ts) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const groupFor = (ts) => {
  const dayDiff = Math.round((startOfDay(Date.now()) - startOfDay(ts)) / 86400000);
  if (dayDiff <= 0) return "Today";
  if (dayDiff === 1) return "Yesterday";
  if (dayDiff <= 7) return "Earlier this week";
  return "Older";
};

const formatTime = (ts) => {
  const d = new Date(ts);
  const group = groupFor(ts);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (group === "Today" || group === "Yesterday") return time;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

// Theme: navy page, lighter navy cards, soft white borders
const CARD = "rounded-xl border border-white/20 bg-[#16284A] shadow-sm";
const SELECT =
  "select select-sm h-9 rounded-full border border-white/20 bg-[#16284A] text-xs text-white focus:outline-blue-400";

const ACTIVITY_STYLE = {
  Uploaded: "bg-blue-500/20 text-blue-300",
  Opened: "bg-slate-500/25 text-slate-200",
  Downloaded: "bg-green-500/20 text-green-300",
};

const FileBadge = ({ type }) => (
  <span
    className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${
      type === "PDF" ? "bg-red-500/20 text-red-300" : "bg-blue-500/20 text-blue-300"
    }`}
  >
    {type === "PDF" ? "PDF" : "IMG"}
  </span>
);

const Recent = () => {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [activityFilter, setActivityFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("all");
  const [range, setRange] = useState("30");

  const filtered = useMemo(() => {
    const cutoff = Number(range) ? Date.now() - Number(range) * 86400000 : 0;
    return items
      .filter((i) => activityFilter === "All" || i.activity === activityFilter)
      .filter((i) => typeFilter === "all" || i.type === typeFilter)
      .filter((i) => i.at >= cutoff)
      .sort((a, b) => b.at - a.at);
  }, [items, activityFilter, typeFilter, range]);

  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach((i) => {
      const g = groupFor(i.at);
      (map[g] = map[g] || []).push(i);
    });
    return GROUP_ORDER.filter((g) => map[g]).map((g) => ({ title: g, items: map[g] }));
  }, [filtered]);

  const toggleFav = (id) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, fav: !i.fav } : i)));

  // Removes it from this list only (the document itself is NOT deleted).
  // Replace with your API call.
  const clearOne = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clearAll = () => setItems([]);

  return (
    <div className="space-y-5 text-white">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Recent</h1>
          <p className="mt-1 text-sm text-slate-300">
            Documents you uploaded, opened or downloaded lately.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="btn btn-sm h-9 min-h-0 border-white/20 bg-transparent px-4 text-white hover:bg-white/10"
          >
            Clear history
          </button>
        )}
      </div>

      {/* Filters */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by activity">
            {ACTIVITIES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setActivityFilter(a)}
                aria-pressed={activityFilter === a}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  activityFilter === a
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-white/20 bg-[#16284A] text-slate-200 hover:bg-[#1B3159]"
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          <select className={`${SELECT} ml-auto`} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by type">
            <option value="all">All types</option>
            <option value="PDF">PDF</option>
            <option value="Image">Image</option>
          </select>
          <select className={SELECT} value={range} onChange={(e) => setRange(e.target.value)} aria-label="Time range">
            {Object.entries(RANGES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      )}

      {/* Empty: no history */}
      {items.length === 0 && (
        <div className={`${CARD} px-6 py-14 text-center`}>
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blue-500/20 text-xl text-blue-300">
            ⏱
          </div>
          <p className="mt-4 text-lg font-semibold">Nothing here yet</p>
          <p className="mt-1 text-sm text-slate-300">
            Files you upload, open or download will show up here.
          </p>
        </div>
      )}

      {/* Empty: filters match nothing */}
      {items.length > 0 && filtered.length === 0 && (
        <div className={`${CARD} px-6 py-12 text-center`}>
          <p className="text-lg font-semibold">No recent activity matches these filters</p>
          <button
            type="button"
            onClick={() => {
              setActivityFilter("All");
              setTypeFilter("all");
              setRange("0");
            }}
            className="btn btn-sm mt-3 border-white/20 bg-transparent text-white hover:bg-white/10"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Grouped list */}
      {grouped.map((group) => (
        <section key={group.title} aria-labelledby={`group-${group.title}`}>
          <h2
            id={`group-${group.title}`}
            className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300"
          >
            {group.title}
          </h2>
          <ul className={`${CARD} divide-y divide-white/10 overflow-hidden`}>
            {group.items.map((i) => (
              <li key={i.id} className="flex items-center gap-3 px-4 py-3 transition hover:bg-[#1B3159]">
                <FileBadge type={i.type} />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold" title={i.name}>{i.name}</p>
                  <p className="truncate text-xs text-slate-300">
                    {i.folder} · {formatSize(i.size)}
                  </p>
                </div>

                <span
                  className={`hidden rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:inline-block ${ACTIVITY_STYLE[i.activity]}`}
                >
                  {i.activity}
                </span>
                <span className="w-14 shrink-0 text-right text-xs text-slate-300">{formatTime(i.at)}</span>

                <button
                  type="button"
                  onClick={() => toggleFav(i.id)}
                  aria-label={i.fav ? "Remove from favourites" : "Add to favourites"}
                  className={`text-lg leading-none ${i.fav ? "text-amber-400" : "text-slate-400 hover:text-amber-300"}`}
                >
                  {i.fav ? "★" : "☆"}
                </button>
                <button
                  type="button"
                  onClick={() => clearOne(i.id)}
                  aria-label={`Remove ${i.name} from recent`}
                  title="Remove from recent (does not delete the file)"
                  className="btn btn-ghost btn-xs text-slate-300 hover:text-white"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export default Recent;