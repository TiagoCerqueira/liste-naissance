export const euros = (n: number, locale = "fr-FR") =>
  n.toLocaleString(locale, { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 ? 2 : 0 });
