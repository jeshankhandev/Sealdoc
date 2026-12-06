import React, { useEffect, useMemo, useState } from "react";

const RETENTION_DAYS = 30;

// ---- Sample data (replace with your API data later) ----
// `daysAgo` is only used to make demo dates; your API should send a real deletedAt date.
const ago = (days) => Date.now() - days * 86400000;

const INITIAL_ITEMS = [
  { id: 1, name: "old-receipt.pdf", type: "PDF", folder: "Receipts", size: 310e3, deletedAt: ago(1) },
  { id: 2, name: "draft-contract.pdf", type: "PDF", folder: "Contracts", size: 1.8e6, deletedAt: ago(4) },
  { id: 3, name: "passport-copy.png", type: "Image", folder: "Identity", size: 1.4e6, deletedAt: ago(8) },
  { id: 4, name: "notes-scan.jpg", type: "Image", folder: "Letters", size: 2.2e6, deletedAt: ago(16) },
  { id: 5, name: "scan-test.pdf", type: "PDF", folder: "Other", size: 420e3, deletedAt: ago(27) },
];

// ---- Helpers ----
const formatSize = (bytes) =>
  bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} KB`;

const formatDate = (ts) =>
  new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const daysLeft = (deletedAt) =>
  Math.max(0, RETENTION_DAYS - Math.floor((Date.now() - deletedAt) / 86400000));

// Theme: navy page, lighter navy cards, soft white borders
const CARD = "rounded-xl border border-white/20 bg-[#16284A] shadow-sm";

const FileBadge = ({ type }) => (
  <span
    className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[10px] font-bold ${
      type === "PDF" ? "bg-red-500/20 text-red-300" : "bg-blue-500/20 text-blue-300"
    }`}
  >
    {type === "PDF" ? "PDF" : "IMG"}
  </span>
);

const Trash = () => {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [selected, setSelected] = useState([]);
  // confirm: null | { ids: number[], all: boolean }
  const [confirm, setConfirm] = useState(null);
  const [typed, setTyped] = useState("");
  const [toast, setToast] = useState("");

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // Items past retention are gone (your backend should do the real purge)
  const visible = useMemo(
    () => items.filter((i) => daysLeft(i.deletedAt) > 0).sort((a, b) => b.deletedAt - a.deletedAt),
    [items]
  );

  const allSelected = visible.length > 0 && visible.every((i) => selected.includes(i.id));
  const toggleAll = () => setSelected(allSelected ? [] : visible.map((i) => i.id));
  const toggleOne = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  // ---- Actions (replace with your API calls) ----
  const restore = (ids) => {
    const names = items.filter((i) => ids.includes(i.id)).map((i) => i.name);
    setItems((prev) => prev.filter((i) => !ids.includes(i.id)));
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    setToast(names.length === 1 ? `${names[0]} restored.` : `${names.length} files restored.`);
  };

  const openConfirm = (ids, all = false) => {
    setConfirm({ ids, all });
    setTyped("");
  };
  const closeConfirm = () => setConfirm(null);

  const deleteForever = () => {
    if (typed !== "DELETE") return;
    const ids = confirm.all ? visible.map((i) => i.id) : confirm.ids;
    setItems((prev) => prev.filter((i) => !ids.includes(i.id)));
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    setToast(ids.length === 1 ? "File deleted permanently." : `${ids.length} files deleted permanently.`);
    closeConfirm();
  };

  const confirmCount = confirm ? (confirm.all ? visible.length : confirm.ids.length) : 0;
  const confirmName =
    confirm && !confirm.all && confirm.ids.length === 1
      ? items.find((i) => i.id === confirm.ids[0])?.name
      : null;

  return (
    <div className="space-y-5 text-white">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Trash</h1>
          <p className="mt-1 text-sm text-slate-300">
            {visible.length} {visible.length === 1 ? "item" : "items"} waiting to be removed.
          </p>
        </div>
        {visible.length > 0 && (
          <button
            type="button"
            onClick={() => openConfirm([], true)}
            className="btn btn-sm h-9 min-h-0 border border-red-400 bg-transparent px-4 text-red-300 hover:border-red-500 hover:bg-red-600 hover:text-white"
          >
            Empty Trash
          </button>
        )}
      </div>

      {/* Info banner */}
      <div className="rounded-xl border border-blue-400/40 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">
        Items are removed after {RETENTION_DAYS} days. Backups may keep copies for their own retention period.
      </div>

      {/* Bulk action bar */}
      {selected.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-400/50 bg-blue-500/10 px-4 py-2 text-sm">
          <span>{selected.length} selected</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setSelected([])} className="btn btn-sm border-white/20 bg-transparent text-white hover:bg-white/10">
              Clear
            </button>
            <button type="button" onClick={() => restore(selected)} className="btn btn-sm border-0 bg-blue-600 text-white hover:bg-blue-500">
              Restore
            </button>
            <button type="button" onClick={() => openConfirm(selected)} className="btn btn-sm border-0 bg-red-600 text-white hover:bg-red-500">
              Delete forever
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {visible.length === 0 && (
        <div className={`${CARD} px-6 py-14 text-center`}>
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-slate-500/25 text-xl text-slate-200">
            ✓
          </div>
          <p className="mt-4 text-lg font-semibold">Trash is empty</p>
          <p className="mt-1 text-sm text-slate-300">Deleted items appear here.</p>
        </div>
      )}

      {/* Table */}
      {visible.length > 0 && (
        <div className={`${CARD} overflow-x-auto`}>
          <table className="table text-white">
            <thead>
              <tr className="border-b border-white/20 bg-[#1E3358] text-xs text-slate-300">
                <th className="w-10">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm border-white/40"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Select all"
                  />
                </th>
                <th>Name</th>
                <th>Folder</th>
                <th>Size</th>
                <th>Deleted</th>
                <th>Removes in</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((i) => {
                const left = daysLeft(i.deletedAt);
                return (
                  <tr key={i.id} className="border-b border-white/10 hover:bg-[#1B3159]">
                    <td>
                      <input
                        type="checkbox"
                        className="checkbox checkbox-sm border-white/40"
                        checked={selected.includes(i.id)}
                        onChange={() => toggleOne(i.id)}
                        aria-label={`Select ${i.name}`}
                      />
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <FileBadge type={i.type} />
                        <span className="font-medium">{i.name}</span>
                      </div>
                    </td>
                    <td className="text-slate-300">{i.folder}</td>
                    <td className="whitespace-nowrap text-slate-300">{formatSize(i.size)}</td>
                    <td className="whitespace-nowrap text-slate-300">{formatDate(i.deletedAt)}</td>
                    <td className="whitespace-nowrap">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          left <= 7 ? "bg-amber-500/20 text-amber-300" : "bg-slate-500/25 text-slate-200"
                        }`}
                      >
                        {left} {left === 1 ? "day" : "days"}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end gap-3 whitespace-nowrap text-sm font-semibold">
                        <button type="button" onClick={() => restore([i.id])} className="text-blue-300 hover:text-blue-200">
                          Restore
                        </button>
                        <span className="text-slate-500" aria-hidden="true">·</span>
                        <button type="button" onClick={() => openConfirm([i.id])} className="text-red-300 hover:text-red-200">
                          Delete forever
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete forever confirmation */}
      {confirm && (
        <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="trash-dialog-title">
          <div className="modal-box border border-white/20 bg-[#16284A] text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-red-500/20 text-lg font-bold text-red-300">
                !
              </span>
              <h3 id="trash-dialog-title" className="text-lg font-bold text-red-300">
                {confirm.all ? "Empty Trash?" : "Delete forever?"}
              </h3>
            </div>

            <p className="mt-3 text-sm text-slate-200">
              {confirm.all
                ? `All ${confirmCount} items in Trash will be permanently deleted.`
                : confirmName
                ? `${confirmName} will be permanently deleted.`
                : `${confirmCount} files will be permanently deleted.`}{" "}
              This cannot be undone.
            </p>
            <p className="mt-2 text-xs text-slate-300">
              Copies may remain in backups until their retention period ends.
            </p>

            <label htmlFor="confirm-delete" className="mt-4 block text-xs font-semibold text-slate-300">
              Type DELETE to confirm
            </label>
            <input
              id="confirm-delete"
              autoFocus
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && deleteForever()}
              placeholder="DELETE"
              className="input mt-1 w-full border-slate-300 bg-white text-slate-900"
            />

            <div className="modal-action">
              <button type="button" onClick={closeConfirm} className="btn border-white/20 bg-transparent text-white hover:bg-white/10">
                Cancel
              </button>
              <button
                type="button"
                onClick={deleteForever}
                disabled={typed !== "DELETE"}
                className="btn border-0 bg-red-600 text-white hover:bg-red-500 disabled:bg-slate-600 disabled:text-slate-400"
              >
                {confirm.all ? "Empty Trash" : "Delete forever"}
              </button>
            </div>
          </div>
          <button type="button" aria-label="Close dialog" className="modal-backdrop" onClick={closeConfirm} />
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

export default Trash;