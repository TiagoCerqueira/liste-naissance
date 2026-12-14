import type { AnchorHTMLAttributes } from "react";
import { linkTo } from "../../router";

/** Adresse de l'espace parents ; chaque page est une sous-adresse (/la-famille/cadeaux…). */
export const BASE = "/la-famille";

/** Lien interne à l'espace parents (sans rechargement). `to` est relatif : "" , "/cadeaux"… */
export function AdminLink({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const href = BASE + to;
  return <a href={href} onClick={linkTo(href)} {...rest} />;
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h1 className="font-script text-5xl leading-tight text-gold-dark sm:text-6xl">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-taupe">{subtitle}</p>}
    </div>
  );
}
