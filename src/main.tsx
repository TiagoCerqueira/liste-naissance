import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { Admin } from "./components/Admin";
import { Annonce } from "./components/Annonce";
import { EnConstruction } from "./components/EnConstruction";
import { enConstruction } from "./config";

// Pages : / (liste), /pronostics (annonce + quiz, sans la liste), /la-famille (espace parents)
const path = window.location.pathname.replace(/\/+$/, "");
// Feature flag « en construction » (src/config.ts) : masque tout sauf l'espace parents.
const Page =
  path === "/la-famille" ? Admin : enConstruction ? EnConstruction : path === "/pronostics" ? Annonce : App;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
