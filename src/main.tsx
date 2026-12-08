import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { Admin } from "./components/Admin";
import { Annonce } from "./components/Annonce";
import { EnConstruction } from "./components/EnConstruction";
import { Loader } from "./components/Loader";
import { NotFound } from "./components/NotFound";
import { apercuParents } from "./config";
import { getSiteSettings } from "./store";

// Pages : / (liste), /pronostics (annonce + quiz, sans la liste), /la-famille (espace parents), le reste = 404.
const path = window.location.pathname.replace(/\/+$/, "").replace(/\/index\.html$/, "");

/** La liste : écran de chargement, puis « en construction » si activé dans /la-famille (sauf aperçu parents). */
function Liste() {
  const [construction, setConstruction] = useState<boolean | null>(apercuParents ? false : null);
  useEffect(() => {
    if (apercuParents) return;
    getSiteSettings()
      .then((s) => setConstruction(s.enConstruction))
      .catch(() => setConstruction(false));
  }, []);
  if (construction === null) return <Loader />;
  return construction ? <EnConstruction /> : <App />;
}

const Page = path === "" ? Liste : path === "/la-famille" ? Admin : path === "/pronostics" ? Annonce : NotFound;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
