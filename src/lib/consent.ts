/**
 * Consentement à la mesure d'audience (Google Analytics 4).
 * Partagé entre le serveur (affichage du bandeau sans clignotement) et le navigateur.
 */

export type Consent = "granted" | "denied";

/** Mémorise le choix du visiteur, accord comme refus, pendant six mois (recommandation de la CNIL). */
export const CONSENT_COOKIE = "mesure_audience";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 182;

/**
 * Durée de vie des cookies d'Analytics : 13 mois au plus, sans prolongation à chaque visite.
 * La balise Google actuelle ignore cette valeur : la durée appliquée est celle réglée dans la propriété GA4
 * (Balise Google → Remplacer les paramètres des cookies). Gardez les deux identiques.
 */
export const ANALYTICS_COOKIE_MAX_AGE = 60 * 60 * 24 * 390;

export function parseConsent(value: string | null | undefined): Consent | null {
  return value === "granted" || value === "denied" ? value : null;
}

/** Identifiant de mesure « G-… », ou null s'il est absent ou mal formé : rien n'est alors affiché ni chargé. */
export function measurementId(value: string | null | undefined): string | null {
  const id = value?.trim().toUpperCase() ?? "";
  return /^G-[A-Z0-9]{6,14}$/.test(id) ? id : null;
}

/** Noms des cookies déposés par Analytics, à effacer quand le visiteur retire son accord. */
export function analyticsCookieNames(cookieHeader: string): string[] {
  return cookieHeader
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => n === "_ga" || n.startsWith("_ga_"));
}

/** Domaines possibles d'un cookie posé depuis cet hôte (hôte seul, puis chaque domaine parent). */
export function cookieDomains(hostname: string): (string | null)[] {
  const parts = hostname.split(".");
  if (parts.length < 2 || /^[\d.]+$/.test(hostname)) return [null];
  return [null, ...parts.slice(0, -1).map((_, i) => `.${parts.slice(i).join(".")}`)];
}
