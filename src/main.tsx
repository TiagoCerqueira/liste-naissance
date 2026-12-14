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
import { currentPath, usePath } from "./router";

// Pages : / (accueil) et /liste (cadeaux), avec navigation sans rechargement ;
// /pronostics (annonce + quiz, sans la liste), /la-famille et ses sous-pages (espace parents), le reste = 404.
// Anciens liens /#liste : on les envoie sur /liste.
if (currentPath() === "" && window.location.hash === "#liste") {
  window.history.replaceState(null, "", "/liste" + window.location.search);
}
const SITE = ["", "/liste"];

/** Site public : écran de chargement, puis « en construction » si activé dans /la-famille (sauf aperçu parents). */
function Site() {
  const path = usePath();
  const [construction, setConstruction] = useState<boolean | null>(apercuParents ? false : null);
  useEffect(() => {
    if (apercuParents) return;
    getSiteSettings()
      .then((s) => setConstruction(s.enConstruction))
      .catch(() => setConstruction(false));
  }, []);
  if (construction === null) return <Loader />;
  if (!SITE.includes(path)) return <NotFound />;
  return construction ? <EnConstruction /> : <App path={path} />;
}

const path = currentPath();
const Page = SITE.includes(path) ? Site : path === "/la-famille" || path.startsWith("/la-famille/") ? Admin : path === "/pronostics" ? Annonce : NotFound;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
