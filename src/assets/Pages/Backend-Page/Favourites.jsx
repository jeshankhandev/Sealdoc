import React, { useMemo, useState } from "react";
import { Link } from "react-router";

// ---- Sample data (replace with your API data later) ----
const INITIAL_DOCS = [
  { id: 1, name: "passport.pdf", type: "PDF", folder: "Identity", category: "Personal", size: 1.2e6, updatedAt: "2026-12-06", fav: true },
  { id: 4, name: "employment-contract.pdf", type: "PDF", folder: "Contracts", category: "Office", size: 3.4e6, updatedAt: "2026-12-01", fav: true },
  { id: 7, name: "nid-card-front.png", type: "Image", folder: "Identity", category: "Personal", size: 1.6e6, updatedAt: "2026-11-20", fav: true },
  { id: 9, name: "nid-card-back.png", type: "Image", folder: "Identity", category: "Personal", size: 1.5e6, updatedAt: "2026-11-20", fav: true },
  { id: 5, name: "visa-scan.pdf", type: "PDF", folder: "Travel", category: "Personal", size: 2.0e6, updatedAt: "2026-10-14", fav: true },
  { id: 2, name: "degree-certificate.pdf", type: "PDF", folder: "Certificates", category: "Education", size: 840e3, updatedAt: "2026-12-05", fav: false },
  { id: 3, name: "laptop-warranty.jpg", type: "Image", folder: "Warranties", category: "Receipts", size: 2.1e6, updatedAt: "2026-12-03", fav: false },
];

const SORTS = {
  newest: { label: "Sort: Newest", fn: (a, b) => b.updatedAt.localeCompare(a.updatedAt) },
  oldest: { label: "Sort: Oldest", fn: (a, b) => a.updatedAt.localeCompare(b.updatedAt) },
  name: { label: "Sort: Name A–Z", fn: (a, b) => a.name.localeCompare(b.name) },
  size: { label: "Sort: Largest", fn: (a, b) => b.size - a.size },
};

const formatSize = (bytes) =>
  bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} KB`;

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

// Theme: navy page, lighter navy cards, soft white borders
const CARD = "rounded-xl border border-white/20 bg-[#16284A] shadow-sm";
const SELECT =
  "select select-sm h-9 rounded-full border border-white/20 bg-[#16284A] text-xs text-white focus:outline-blue-400";

const FileBadge = ({ type }) => (
  <span
    className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${
      type === "PDF" ? "bg-red-500/20 text-red-300" : "bg-blue-500/20 text-blue-300"
    }`}
  >
    {type === "PDF" ? "PDF" : "IMG"}
  </span>
);

const Favourites = () => {
  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [view, setView] = useState("grid");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortKey, setSortKey] = useState("newest");
  const [undoId, setUndoId] = useState(null); // last removed favourite

  const favourites = useMemo(
    () =>
      docs
        .filter((d) => d.fav)
        .filter((d) => typeFilter === "all" || d.type === typeFilter)
        .sort(SORTS[sortKey].fn),
    [docs, typeFilter, sortKey]
  );

  const totalFavourites = docs.filter((d) => d.fav).length;

  // Replace with your API call
  const removeFavourite = (id) => {
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, fav: false } : d)));
    setUndoId(id);
  };

  const undoRemove = () => {
    setDocs((prev) => prev.map((d) => (d.id === undoId ? { ...d, fav: true } : d)));
    setUndoId(null);
  };

  const StarButton = ({ doc }) => (
    <button
      type="button"
      onClick={() => removeFavourite(doc.id)}
      aria-label={`Remove ${doc.name} from favourites`}
      title="Remove from favourites"
      className="text-xl leading-none text-amber-400 transition hover:scale-110 hover:text-amber-300"
    >
      ★
    </button>
  );

  return (
    <div className="space-y-5 text-white">
      {/* Title + view toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Favourites</h1>
          <p className="mt-1 text-sm text-slate-300">
            {totalFavourites} starred {totalFavourites === 1 ? "document" : "documents"} for quick access.
          </p>
        </div>

        <div className="join" role="group" aria-label="Change view">
          {["grid", "table"].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`btn join-item btn-sm h-9 min-h-0 border-white/20 px-5 capitalize ${
                view === v
                  ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-600"
                  : "bg-[#16284A] text-slate-200 hover:bg-[#1B3159]"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      {totalFavourites > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <select className={SELECT} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by type">
            <option value="all">All types</option>
            <option value="PDF">PDF</option>
            <option value="Image">Image</option>
          </select>
          <select className={SELECT} value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort favourites">
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key}>{s.label}</option>
            ))}
          </select>
        </div>
      )}

      {/* Empty: no favourites at all */}
      {totalFavourites === 0 && (
        <div className={`${CARD} px-6 py-14 text-center`}>
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-500/20 text-2xl text-amber-300">
            ☆
          </div>
          <p className="mt-4 text-lg font-semibold">No favourites yet</p>
          <p className="mt-1 text-sm text-slate-300">
            Tap the star on any document to keep it here for quick access.
          </p>
          <Link
            to="/app/documents"
            className="btn mt-5 border-0 bg-blue-600 px-6 text-white hover:bg-blue-500"
          >
            Browse all documents
          </Link>
        </div>
      )}

      {/* Empty: filter matches nothing */}
      {totalFavourites > 0 && favourites.length === 0 && (
        <div className={`${CARD} px-6 py-12 text-center`}>
          <p className="text-lg font-semibold">No favourites match this filter</p>
          <button
            type="button"
            onClick={() => setTypeFilter("all")}
            className="btn btn-sm mt-3 border-white/20 bg-transparent text-white hover:bg-white/10"
          >
            Clear filter
          </button>
        </div>
      )}

      {/* GRID VIEW */}
      {favourites.length > 0 && view === "grid" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favourites.map((d) => (
            <div key={d.id} className={`${CARD} p-4 transition hover:border-blue-400`}>
              <div className="flex items-start justify-between">
                <FileBadge type={d.type} />
                <StarButton doc={d} />
              </div>
              <p className="mt-4 truncate text-sm font-semibold" title={d.name}>{d.name}</p>
              <p className="mt-1 text-xs text-slate-300">
                {d.folder} · {formatSize(d.size)} · {formatDate(d.updatedAt)}
              </p>
              <span className="mt-3 inline-block rounded-full bg-green-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-green-300">
                Encrypted
              </span>
            </div>
          ))}
        </div>
      )}

      {/* TABLE VIEW */}
      {favourites.length > 0 && view === "table" && (
        <div className={`${CARD} overflow-x-auto`}>
          <table className="table text-white">
            <thead>
              <tr className="border-b border-white/20 bg-[#1E3358] text-xs text-slate-300">
                <th>Name</th>
                <th>Folder</th>
                <th>Category</th>
                <th>Size</th>
                <th>Updated</th>
                <th className="w-10 text-center">★</th>
              </tr>
            </thead>
            <tbody>
              {favourites.map((d) => (
                <tr key={d.id} className="border-b border-white/10 hover:bg-[#1B3159]">
                  <td>
                    <div className="flex items-center gap-3">
                      <FileBadge type={d.type} />
                      <span className="font-medium">{d.name}</span>
                    </div>
                  </td>
                  <td className="text-slate-300">{d.folder}</td>
                  <td className="text-slate-300">{d.category}</td>
                  <td className="whitespace-nowrap text-slate-300">{formatSize(d.size)}</td>
                  <td className="whitespace-nowrap text-slate-300">{formatDate(d.updatedAt)}</td>
                  <td className="text-center"><StarButton doc={d} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Undo toast */}
      {undoId && (
        <div className="toast toast-end z-50">
          <div className="alert border border-white/20 bg-[#16284A] text-sm text-white">
            <span>Removed from favourites.</span>
            <button type="button" onClick={undoRemove} className="btn btn-sm border-0 bg-blue-600 text-white hover:bg-blue-500">
              Undo
            </button>
            <button
              type="button"
              onClick={() => setUndoId(null)}
              aria-label="Dismiss"
              className="btn btn-ghost btn-sm text-slate-300"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Favourites;