import React from "react";
import { Outlet } from "react-router";
import Navbar from "../assets/Components/Navbar";
import Footer from "../assets/Components/Footer";

const Root = () => {
  return (
    <>
      <div className="flex flex-col min-h-screen">
        <Navbar></Navbar>
        <main className="flex-grow bg-white">
          <Outlet />
        </main>
        <Footer></Footer>
      </div>

      
    </>
  );
};

export default Root;
