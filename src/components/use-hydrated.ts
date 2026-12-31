"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Vrai une fois le composant hydraté côté navigateur (faux pendant le rendu serveur). */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
