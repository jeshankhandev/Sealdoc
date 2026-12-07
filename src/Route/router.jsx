import { createBrowserRouter } from "react-router";
import Root from "./Root";
import DashRoot from "./DashRoot";
import Home from "../assets/Home Page/Home";
import Login from "../assets/Pages/Authentication/Login";
import Registration from "../assets/Pages/Authentication/Registration";
import Dashboard from "../assets/Pages/Backend-Page/Dashboard";
import AllDocuments from "../assets/Pages/Backend-Page/AllDocuments";
import Folders from "../assets/Pages/Backend-Page/Folders";
import Favourites from "../assets/Pages/Backend-Page/Favourites";
import Recent from "../assets/Pages/Backend-Page/Recent";
import Trash from "../assets/Pages/Backend-Page/Trash";
import SecurityCenter from "../assets/Pages/Backend-Page/SecurityCenter";
import Settings from "../assets/Pages/Backend-Page/Settings";
import ContactUs from "../assets/Pages/ContactUs";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [{ index: true, Component: Home },
      { path: "contact", Component: ContactUs },
    ],

  },
  
  { path: "/login", Component: Login },
  { path: "/register", Component: Registration },
  {
    path: "/dashboard",
    Component:DashRoot ,
    children: [
      { index: true, Component: Dashboard },
      { path: "alldocuments", Component: AllDocuments },
      { path: "folders", Component: Folders },
      { path: "favourites", Component: Favourites },
      { path: "recent", Component: Recent },
      { path: "trash", Component: Trash },
      { path: "security", Component: SecurityCenter },
      { path: "settings", Component: Settings },
      
      
    ],
    
  },
]);
