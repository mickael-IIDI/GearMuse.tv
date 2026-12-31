"use client";

import { useSyncExternalStore } from "react";
import { analyticsCookieNames, CONSENT_COOKIE, CONSENT_MAX_AGE, cookieDomains, parseConsent, type Consent } from "@/lib/consent";

/* Choix du visiteur (cookie) et réouverture du bandeau, exposés comme une source externe. */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

let reopened = false;

function readConsent(): Consent | null {
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent(raw?.slice(CONSENT_COOKIE.length + 1));
}

export function setConsent(value: Consent) {
  document.cookie = `${CONSENT_COOKIE}=${value}; path=/; max-age=${CONSENT_MAX_AGE}; samesite=lax`;
  if (value === "denied") {
    for (const name of analyticsCookieNames(document.cookie))
      for (const domain of cookieDomains(window.location.hostname)) document.cookie = `${name}=; path=/; max-age=0${domain ? `; domain=${domain}` : ""}`;
  }
  reopened = false;
  notify();
}

/** Rouvre le bandeau (« Gérer les cookies »). */
export function openConsent() {
  reopened = true;
  notify();
}

/** initial : valeur lue par le serveur dans le cookie, pour un premier affichage identique des deux côtés. */
export function useConsent(initial: Consent | null): Consent | null {
  return useSyncExternalStore(subscribe, readConsent, () => initial);
}

export function useConsentReopened(): boolean {
  return useSyncExternalStore(subscribe, () => reopened, () => false);
}
