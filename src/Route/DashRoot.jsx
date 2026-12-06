import React from "react";
import { Outlet } from "react-router";
import Sidebar from "../assets/Components/Backend/Sidebar";
import DashFooter from "../assets/Components/Backend/DashFooter";

const DashRoot = () => {
  const closeDrawer = () => {
    const toggle = document.getElementById("sidebar-drawer");
    if (toggle) toggle.checked = false;
  };

  return (
    <div className="drawer lg:drawer-open">
      <input id="sidebar-drawer" type="checkbox" className="drawer-toggle" />

      {/* ================= RIGHT SIDE: header + page + footer ================= */}
      <div className="drawer-content flex min-h-dvh flex-col bg-[#0F1B33]">
        <header className="flex h-16 items-center gap-3 border-b-2 border-white bg-[#0F1B33] px-4">
  {/* Mobile menu button */}
  <label
    htmlFor="sidebar-drawer"
    className="btn btn-ghost btn-square text-white lg:hidden"
    aria-label="Open menu"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-6 w-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  </label>

  {/* Search pill */}
  <input
    type="search"
    placeholder="Search documents..."
    className="input h-10 w-full max-w-md flex-1 rounded-full border-0 bg-slate-100 px-5 text-sm text-slate-800 placeholder:text-slate-400"
  />

  {/* Right side: status, help, avatar */}
  <div className="ml-auto flex items-center gap-4">
    <span className="hidden rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800 sm:inline-block">
      Vault unlocked
    </span>
    <button type="button" className="hidden text-sm text-slate-300 hover:text-white sm:block">
      Help
    </button>
    <button
      type="button"
      aria-label="Profile menu"
      className="grid h-10 w-10 place-items-center rounded-full bg-blue-600 text-sm font-bold text-white hover:bg-blue-500"
    >
      J
    </button>
  </div>
</header>

        <main className="flex-1 bg-[#0F1B33] p-6">
          <Outlet />
        </main>

        <div className="border-t-2 border-white">
          <DashFooter />
        </div>
      </div>

      {/* ================= LEFT SIDE: full-height sidebar ================= */}
      <div className="drawer-side z-40">
        <label
          htmlFor="sidebar-drawer"
          aria-label="Close menu"
          className="drawer-overlay"
        />
        {/* h-dvh = full screen height, so Storage sticks to the bottom */}
        <div className="h-dvh border-r-2 border-white">
          <Sidebar onNavigate={closeDrawer} />
        </div>
      </div>
    </div>
  );
};

export default DashRoot;