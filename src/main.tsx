import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { Admin } from "./components/Admin";
import { Annonce } from "./components/Annonce";

// Pages : / (liste), /pronostics (annonce + quiz, sans la liste), /la-famille (espace parents)
const path = window.location.pathname.replace(/\/+$/, "");
const Page = path === "/la-famille" ? Admin : path === "/pronostics" ? Annonce : App;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
