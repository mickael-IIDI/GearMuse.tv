"use client";

import { useEffect, useRef } from "react";
import { setConsent, useConsent, useConsentReopened } from "@/components/analytics/store";
import { useI18n } from "@/components/locale-provider";
import Link from "@/components/ui/link";
import { ANALYTICS_COOKIE_MAX_AGE, type Consent } from "@/lib/consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * Balise Google (gtag.js) pour Google Analytics 4. Rien n'est demandé à Google avant l'accord du visiteur :
 * ni script, ni cookie, ni requête. Les signaux publicitaires restent toujours refusés.
 * Les changements de page sont suivis par la « mesure améliorée » de la propriété GA4 (historique du navigateur).
 */
function loadGoogleTag(id: string) {
  if (document.getElementById("google-tag")) return;
  const layer = (window.dataLayer ??= []);
  // gtag.js attend l'objet « arguments » lui-même, pas un tableau.
  const gtag: (...args: unknown[]) => void = function () {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  gtag("js", new Date());
  gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: ANALYTICS_COOKIE_MAX_AGE, cookie_update: false });
  const s = document.createElement("script");
  s.id = "google-tag";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

/** Bandeau de consentement et chargement de la balise. Affiché uniquement si un identifiant de mesure est configuré. */
export function Analytics({ id, initial }: { id: string; initial: Consent | null }) {
  const { t } = useI18n();
  const consent = useConsent(initial);
  const reopened = useConsentReopened();
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    // Drapeau officiel de désactivation : prend effet immédiatement, même si la balise est déjà chargée.
    (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = consent !== "granted";
    if (consent === "granted") loadGoogleTag(id);
  }, [consent, id]);

  useEffect(() => {
    if (reopened) panel.current?.focus();
  }, [reopened]);

  if (consent && !reopened) return null;
  const button = "h-10 flex-1 rounded-full border border-line bg-soft px-5 text-sm font-semibold hover:bg-hover sm:flex-none";
  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-label={t.consent.title}
      data-nosnippet=""
      className="fixed inset-x-3 bottom-3 z-[55] flex flex-col gap-3 rounded-2xl border border-line bg-elev p-4 shadow-[var(--shadow)] sm:left-auto sm:right-4 sm:max-w-[420px]"
    >
      <p className="text-[13.5px] leading-snug text-muted">
        {t.consent.text} <Link href="/confidentialite#mesure" className="text-link underline">{t.consent.more}</Link>
      </p>
      <div className="flex gap-2 sm:justify-end">
        <button type="button" className={button} onClick={() => setConsent("denied")}>{t.consent.refuse}</button>
        <button type="button" className={button} onClick={() => setConsent("granted")}>{t.consent.accept}</button>
      </div>
    </section>
  );
}
