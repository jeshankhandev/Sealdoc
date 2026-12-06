import React, { useMemo, useState } from "react";

// ---- Sample data (replace with your API data later) ----
const INITIAL_FOLDERS = [
  { id: 1, name: "Personal", parentId: null },
  { id: 2, name: "Identity", parentId: 1 },
  { id: 3, name: "Travel", parentId: 1 },
  { id: 4, name: "Education", parentId: null },
  { id: 5, name: "Certificates", parentId: 4 },
  { id: 6, name: "Transcripts", parentId: 4 },
  { id: 7, name: "Office", parentId: null },
  { id: 8, name: "Receipts", parentId: null },
];

const INITIAL_DOCS = [
  { id: 1, name: "passport.pdf", type: "PDF", folderId: 2, size: 1.2e6, updatedAt: "2026-12-06", fav: true },
  { id: 2, name: "nid-card-front.png", type: "Image", folderId: 2, size: 1.6e6, updatedAt: "2026-11-20", fav: false },
  { id: 3, name: "nid-card-back.png", type: "Image", folderId: 2, size: 1.5e6, updatedAt: "2026-11-20", fav: true },
  { id: 4, name: "driving-licence.pdf", type: "PDF", folderId: 2, size: 900e3, updatedAt: "2026-11-02", fav: false },
  { id: 5, name: "visa-scan.pdf", type: "PDF", folderId: 3, size: 2.0e6, updatedAt: "2026-10-14", fav: true },
  { id: 6, name: "birth-certificate.pdf", type: "PDF", folderId: 2, size: 700e3, updatedAt: "2026-09-09", fav: false },
  { id: 7, name: "degree-certificate.pdf", type: "PDF", folderId: 5, size: 840e3, updatedAt: "2026-12-05", fav: false },
  { id: 8, name: "transcript-2024.pdf", type: "PDF", folderId: 6, size: 610e3, updatedAt: "2026-11-28", fav: false },
  { id: 9, name: "employment-contract.pdf", type: "PDF", folderId: 7, size: 3.4e6, updatedAt: "2026-12-01", fav: true },
  { id: 10, name: "laptop-warranty.jpg", type: "Image", folderId: 8, size: 2.1e6, updatedAt: "2026-12-03", fav: false },
];

const formatSize = (bytes) =>
  bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} KB`;

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

// Theme: navy page, lighter navy cards, soft white borders
const CARD = "rounded-xl border border-white/20 bg-[#16284A] shadow-sm";

const FileBadge = ({ type }) => (
  <span
    className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${
      type === "PDF" ? "bg-red-500/20 text-red-300" : "bg-blue-500/20 text-blue-300"
    }`}
  >
    {type === "PDF" ? "PDF" : "IMG"}
  </span>
);

const Folders = () => {
  const [folders, setFolders] = useState(INITIAL_FOLDERS);
  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [selectedId, setSelectedId] = useState(2);
  const [expanded, setExpanded] = useState([1, 4]);
  // dialog: null | { mode: "new" | "rename", parentId?, folderId? }
  const [dialog, setDialog] = useState(null);
  const [nameInput, setNameInput] = useState("");
  const [error, setError] = useState("");

  const selected = folders.find((f) => f.id === selectedId);
  const childrenOf = (parentId) => folders.filter((f) => f.parentId === parentId);
  const fileCount = (folderId) => docs.filter((d) => d.folderId === folderId).length;

  // Breadcrumb: Folders / Personal / Identity
  const path = useMemo(() => {
    const parts = [];
    let current = folders.find((f) => f.id === selectedId);
    while (current) {
      parts.unshift(current);
      current = folders.find((f) => f.id === current.parentId);
    }
    return parts;
  }, [folders, selectedId]);

  const subFolders = childrenOf(selectedId);
  const files = docs.filter((d) => d.folderId === selectedId);

  const toggleExpand = (id) =>
    setExpanded((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleFav = (id) =>
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, fav: !d.fav } : d)));

  // ---- Dialog handling ----
  const openNew = (parentId) => {
    setDialog({ mode: "new", parentId });
    setNameInput("");
    setError("");
  };

  const openRename = (folder) => {
    setDialog({ mode: "rename", folderId: folder.id });
    setNameInput(folder.name);
    setError("");
  };

  const closeDialog = () => setDialog(null);

  const submitDialog = (e) => {
    e.preventDefault();
    const name = nameInput.trim();
    if (!name) return setError("Please enter a folder name.");

    const parentId =
      dialog.mode === "new"
        ? dialog.parentId
        : folders.find((f) => f.id === dialog.folderId)?.parentId ?? null;

    const duplicate = folders.some(
      (f) =>
        f.parentId === parentId &&
        f.id !== dialog.folderId &&
        f.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) return setError("A folder with this name already exists here.");

    if (dialog.mode === "new") {
      // Replace with your API call; use the id your backend returns
      const newFolder = { id: Date.now(), name, parentId };
      setFolders((prev) => [...prev, newFolder]);
      if (parentId) setExpanded((prev) => (prev.includes(parentId) ? prev : [...prev, parentId]));
      setSelectedId(newFolder.id);
    } else {
      setFolders((prev) => prev.map((f) => (f.id === dialog.folderId ? { ...f, name } : f)));
    }
    closeDialog();
  };

  // ---- Tree ----
  const renderTree = (parentId, depth = 0) =>
    childrenOf(parentId).map((folder) => {
      const kids = childrenOf(folder.id);
      const isOpen = expanded.includes(folder.id);
      const isActive = folder.id === selectedId;

      return (
        <li key={folder.id}>
          <div
            className={`flex items-center gap-1 rounded-lg pr-2 text-sm transition-colors ${
              isActive ? "bg-blue-600 text-white" : "text-slate-200 hover:bg-white/10"
            }`}
            style={{ paddingLeft: `${depth * 16 + 4}px` }}
          >
            <button
              type="button"
              onClick={() => kids.length && toggleExpand(folder.id)}
              aria-label={isOpen ? `Collapse ${folder.name}` : `Expand ${folder.name}`}
              className={`grid h-8 w-6 place-items-center text-xs ${kids.length ? "" : "invisible"}`}
            >
              {isOpen ? "▾" : "▸"}
            </button>
            <button
              type="button"
              onClick={() => setSelectedId(folder.id)}
              aria-current={isActive ? "true" : undefined}
              className="flex flex-1 items-center justify-between py-2 text-left"
            >
              <span className={isActive || depth === 0 ? "font-semibold" : ""}>{folder.name}</span>
              <span className={`text-xs ${isActive ? "text-blue-100" : "text-slate-400"}`}>
                {fileCount(folder.id)}
              </span>
            </button>
          </div>
          {kids.length > 0 && isOpen && <ul className="mt-1 space-y-1">{renderTree(folder.id, depth + 1)}</ul>}
        </li>
      );
    });

  return (
    <div className="space-y-5 text-white">
      <div>
        <h1 className="text-2xl font-bold">Folders</h1>
        <p className="mt-1 text-sm text-slate-300">Organise your documents into folders.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        {/* LEFT: folder tree */}
        <aside className={`${CARD} h-fit p-3`}>
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold">Folders</h2>
            <button
              type="button"
              onClick={() => openNew(null)}
              aria-label="Create top-level folder"
              className="btn btn-sm h-8 min-h-0 w-8 border-0 bg-blue-600 p-0 text-lg text-white hover:bg-blue-500"
            >
              +
            </button>
          </div>
          <ul className="space-y-1">{renderTree(null)}</ul>
        </aside>

        {/* RIGHT: selected folder contents */}
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-slate-300">
              <span>Folders</span>
              {path.map((p, i) => (
                <React.Fragment key={p.id}>
                  <span aria-hidden="true">/</span>
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`hover:text-white ${i === path.length - 1 ? "font-semibold text-white" : ""}`}
                  >
                    {p.name}
                  </button>
                </React.Fragment>
              ))}
            </nav>

            <div className="flex gap-2">
              {selected && (
                <button
                  type="button"
                  onClick={() => openRename(selected)}
                  className="btn btn-sm h-9 min-h-0 border-white/20 bg-transparent px-4 text-white hover:bg-white/10"
                >
                  Rename
                </button>
              )}
              <button
                type="button"
                onClick={() => openNew(selectedId)}
                className="btn btn-sm h-9 min-h-0 border border-blue-500 bg-transparent px-4 text-blue-300 hover:bg-blue-600 hover:text-white"
              >
                New folder
              </button>
            </div>
          </div>

          {/* Sub-folders */}
          {subFolders.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {subFolders.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(f.id);
                    setExpanded((prev) => (prev.includes(selectedId) ? prev : [...prev, selectedId]));
                  }}
                  className={`${CARD} flex items-center gap-3 p-3 text-left transition hover:border-blue-400 hover:bg-[#1B3159]`}
                >
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-amber-500/20 text-xs font-bold text-amber-300">
                    DIR
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{f.name}</span>
                    <span className="block text-xs text-slate-300">{fileCount(f.id)} files</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Files */}
          {files.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {files.map((d) => (
                <div key={d.id} className={`${CARD} p-4 transition hover:border-blue-400`}>
                  <div className="flex items-start justify-between">
                    <FileBadge type={d.type} />
                    <button
                      type="button"
                      onClick={() => toggleFav(d.id)}
                      aria-label={d.fav ? "Remove from favourites" : "Add to favourites"}
                      className={`text-lg leading-none ${d.fav ? "text-amber-400" : "text-slate-400 hover:text-amber-300"}`}
                    >
                      {d.fav ? "★" : "☆"}
                    </button>
                  </div>
                  <p className="mt-4 truncate text-sm font-semibold" title={d.name}>{d.name}</p>
                  <p className="mt-1 text-xs text-slate-300">
                    {formatSize(d.size)} · {formatDate(d.updatedAt)}
                  </p>
                  <span className="mt-3 inline-block rounded-full bg-green-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-green-300">
                    Encrypted
                  </span>
                </div>
              ))}
            </div>
          ) : (
            subFolders.length === 0 && (
              <div className={`${CARD} px-6 py-14 text-center`}>
                <p className="text-lg font-semibold">This folder is empty</p>
                <p className="mt-1 text-sm text-slate-300">Drag files here or upload a document to get started.</p>
              </div>
            )
          )}
        </section>
      </div>

      {/* New / Rename folder dialog */}
      {dialog && (
        <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="folder-dialog-title">
          <form
            onSubmit={submitDialog}
            className="modal-box border border-white/20 bg-[#16284A] text-white"
          >
            <h3 id="folder-dialog-title" className="text-lg font-bold">
              {dialog.mode === "new" ? "New folder" : "Rename folder"}
            </h3>
            {dialog.mode === "new" && (
              <p className="mt-1 text-xs text-slate-300">
                Location: {dialog.parentId ? folders.find((f) => f.id === dialog.parentId)?.name : "Top level"}
              </p>
            )}

            <label className="mt-4 block text-xs font-semibold text-slate-300" htmlFor="folder-name">
              Folder name
            </label>
            <input
              id="folder-name"
              autoFocus
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                setError("");
              }}
              placeholder="e.g. Passport scans"
              className={`input mt-1 w-full bg-white text-slate-900 ${error ? "border-red-500" : "border-slate-300"}`}
            />
            {error && <p className="mt-1 text-xs text-red-300">{error}</p>}

            <div className="modal-action">
              <button type="button" onClick={closeDialog} className="btn border-white/20 bg-transparent text-white hover:bg-white/10">
                Cancel
              </button>
              <button type="submit" className="btn border-0 bg-blue-600 text-white hover:bg-blue-500">
                {dialog.mode === "new" ? "Create folder" : "Save"}
              </button>
            </div>
          </form>
          <button type="button" aria-label="Close dialog" className="modal-backdrop" onClick={closeDialog} />
        </div>
      )}
    </div>
  );
};

export default Folders;