import React, { useMemo, useState } from "react";

// ---- Sample data (replace with your API data later) ----
const INITIAL_DOCS = [
  { id: 1, name: "passport.pdf", type: "PDF", folder: "Identity", category: "Personal", size: 1.2e6, updatedAt: "2026-12-06", fav: true },
  { id: 2, name: "degree-certificate.pdf", type: "PDF", folder: "Certificates", category: "Education", size: 840e3, updatedAt: "2026-12-05", fav: false },
  { id: 3, name: "laptop-warranty.jpg", type: "Image", folder: "Warranties", category: "Receipts", size: 2.1e6, updatedAt: "2026-12-03", fav: false },
  { id: 4, name: "employment-contract.pdf", type: "PDF", folder: "Contracts", category: "Office", size: 3.4e6, updatedAt: "2026-12-01", fav: true },
  { id: 5, name: "transcript-2024.pdf", type: "PDF", folder: "Transcripts", category: "Education", size: 610e3, updatedAt: "2026-11-28", fav: false },
  { id: 6, name: "electric-bill-nov.pdf", type: "PDF", folder: "Bills", category: "Receipts", size: 220e3, updatedAt: "2026-11-25", fav: false },
  { id: 7, name: "nid-card-front.png", type: "Image", folder: "Identity", category: "Personal", size: 1.6e6, updatedAt: "2026-11-20", fav: true },
  { id: 8, name: "offer-letter.pdf", type: "PDF", folder: "Letters", category: "Office", size: 390e3, updatedAt: "2026-11-12", fav: false },
  { id: 9, name: "nid-card-back.png", type: "Image", folder: "Identity", category: "Personal", size: 1.5e6, updatedAt: "2026-11-20", fav: false },
  { id: 10, name: "driving-licence.pdf", type: "PDF", folder: "Identity", category: "Personal", size: 900e3, updatedAt: "2026-11-02", fav: false },
  { id: 11, name: "phone-receipt.jpg", type: "Image", folder: "Bills", category: "Receipts", size: 1.1e6, updatedAt: "2026-10-18", fav: false },
  { id: 12, name: "meeting-notes.pdf", type: "PDF", folder: "Letters", category: "Office", size: 150e3, updatedAt: "2026-10-05", fav: false },
];

const PAGE_SIZE = 8;

const SORTS = {
  newest: { label: "Sort: Newest", fn: (a, b) => b.updatedAt.localeCompare(a.updatedAt) },
  oldest: { label: "Sort: Oldest", fn: (a, b) => a.updatedAt.localeCompare(b.updatedAt) },
  name: { label: "Sort: Name A–Z", fn: (a, b) => a.name.localeCompare(b.name) },
  size: { label: "Sort: Largest", fn: (a, b) => b.size - a.size },
};

// ---- Helpers ----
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
    className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[10px] font-bold ${
      type === "PDF" ? "bg-red-500/20 text-red-300" : "bg-blue-500/20 text-blue-300"
    }`}
  >
    {type === "PDF" ? "PDF" : "IMG"}
  </span>
);

const AllDocuments = ({ onUpload }) => {
  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [view, setView] = useState("table");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [folderFilter, setFolderFilter] = useState("all");
  const [sortKey, setSortKey] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);

  const categories = useMemo(() => [...new Set(INITIAL_DOCS.map((d) => d.category))], []);
  const folders = useMemo(() => [...new Set(INITIAL_DOCS.map((d) => d.folder))], []);

  const filtered = useMemo(
    () =>
      docs
        .filter((d) => typeFilter === "all" || d.type === typeFilter)
        .filter((d) => categoryFilter === "all" || d.category === categoryFilter)
        .filter((d) => folderFilter === "all" || d.folder === folderFilter)
        .sort(SORTS[sortKey].fn),
    [docs, typeFilter, categoryFilter, folderFilter, sortKey]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
    setSelected([]);
  };

  const toggleFav = (id) =>
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, fav: !d.fav } : d)));

  const toggleSelect = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const allOnPageSelected = pageItems.length > 0 && pageItems.every((d) => selected.includes(d.id));
  const toggleSelectAll = () =>
    setSelected(allOnPageSelected ? [] : pageItems.map((d) => d.id));

  // Replace with your real "move to Trash" API call + confirmation modal
  const moveSelectedToTrash = () => {
    setDocs((prev) => prev.filter((d) => !selected.includes(d.id)));
    setSelected([]);
  };

  const Star = ({ doc }) => (
    <button
      type="button"
      onClick={() => toggleFav(doc.id)}
      aria-label={doc.fav ? "Remove from favourites" : "Add to favourites"}
      className={`text-lg leading-none ${doc.fav ? "text-amber-400" : "text-slate-400 hover:text-amber-300"}`}
    >
      {doc.fav ? "★" : "☆"}
    </button>
  );

  return (
    <div className="space-y-5 text-white">
      {/* Title + view toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">All documents</h1>
          <p className="mt-1 text-sm text-slate-300">
            {filtered.length} {filtered.length === 1 ? "file" : "files"}, encrypted on this device
          </p>
        </div>

        <div className="join" role="group" aria-label="Change view">
          {["table", "grid"].map((v) => (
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
      <div className="flex flex-wrap items-center gap-3">
        <select className={SELECT} value={typeFilter} onChange={changeFilter(setTypeFilter)} aria-label="Filter by type">
          <option value="all">All types</option>
          <option value="PDF">PDF</option>
          <option value="Image">Image</option>
        </select>
        <select className={SELECT} value={categoryFilter} onChange={changeFilter(setCategoryFilter)} aria-label="Filter by category">
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select className={SELECT} value={folderFilter} onChange={changeFilter(setFolderFilter)} aria-label="Filter by folder">
          <option value="all">All folders</option>
          {folders.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <select className={SELECT} value={sortKey} onChange={changeFilter(setSortKey)} aria-label="Sort documents">
          {Object.entries(SORTS).map(([key, s]) => (
            <option key={key} value={key}>{s.label}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={onUpload}
          className="btn ml-auto h-9 min-h-0 border-0 bg-blue-600 px-6 text-white hover:bg-blue-500"
        >
          Upload
        </button>
      </div>

      {/* Bulk action bar */}
      {selected.length > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-blue-400/50 bg-blue-500/10 px-4 py-2 text-sm">
          <span>{selected.length} selected</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setSelected([])} className="btn btn-sm border-white/20 bg-transparent text-white hover:bg-white/10">
              Clear
            </button>
            <button type="button" onClick={moveSelectedToTrash} className="btn btn-sm border-0 bg-red-600 text-white hover:bg-red-500">
              Move to Trash
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className={`${CARD} px-6 py-14 text-center`}>
          <p className="text-lg font-semibold">No documents found</p>
          <p className="mt-1 text-sm text-slate-300">Try changing the filters, or upload a new file.</p>
        </div>
      )}

      {/* TABLE VIEW */}
      {filtered.length > 0 && view === "table" && (
        <div className={`${CARD} overflow-x-auto`}>
          <table className="table text-white">
            <thead>
              <tr className="border-b border-white/20 bg-[#1E3358] text-xs text-slate-300">
                <th className="w-10">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm border-white/40"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all on this page"
                  />
                </th>
                <th>Name</th>
                <th>Folder</th>
                <th>Category</th>
                <th>Size</th>
                <th>Updated</th>
                <th className="w-10 text-center">★</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((d) => (
                <tr key={d.id} className="border-b border-white/10 hover:bg-[#1B3159]">
                  <td>
                    <input
                      type="checkbox"
                      className="checkbox checkbox-sm border-white/40"
                      checked={selected.includes(d.id)}
                      onChange={() => toggleSelect(d.id)}
                      aria-label={`Select ${d.name}`}
                    />
                  </td>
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
                  <td className="text-center"><Star doc={d} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* GRID VIEW */}
      {filtered.length > 0 && view === "grid" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pageItems.map((d) => (
            <div key={d.id} className={`${CARD} p-4 transition hover:border-blue-400`}>
              <div className="flex items-start justify-between">
                <FileBadge type={d.type} />
                <div className="flex items-center gap-3">
                  <Star doc={d} />
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm border-white/40"
                    checked={selected.includes(d.id)}
                    onChange={() => toggleSelect(d.id)}
                    aria-label={`Select ${d.name}`}
                  />
                </div>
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

      {/* Pagination */}
      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-300">
          <span>
            Showing {start + 1}–{Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="join">
            <button
              type="button"
              className="btn join-item btn-sm border-white/20 bg-[#16284A] text-white hover:bg-[#1B3159] disabled:opacity-40"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              aria-label="Previous page"
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                aria-current={p === currentPage ? "page" : undefined}
                className={`btn join-item btn-sm border-white/20 ${
                  p === currentPage
                    ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-600"
                    : "bg-[#16284A] text-white hover:bg-[#1B3159]"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              className="btn join-item btn-sm border-white/20 bg-[#16284A] text-white hover:bg-[#1B3159] disabled:opacity-40"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              aria-label="Next page"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllDocuments;