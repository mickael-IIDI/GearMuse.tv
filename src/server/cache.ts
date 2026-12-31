import { cache } from "react";
import { revalidateTag, unstable_cache } from "next/cache";

/**
 * Cache partagé des lectures publiques du catalogue.
 *
 * Les pages restent rendues à la demande (langue et thème viennent de cookies), mais leurs données
 * sont relues dans le cache : la base Neon peut ainsi se mettre en veille entre deux mises à jour,
 * même quand des robots parcourent tout le site. L'administration, elle, lit toujours la base.
 *
 * Deux durées :
 * - « list » (listes, compteurs, plan du site) : vidé chaque nuit par les tâches planifiées, 24 h au plus ;
 * - « detail » (pages vidéo, les plus nombreuses et les plus parcourues par les robots) : 7 jours, car leur
 *   contenu change rarement. Les relire toutes chaque jour tiendrait la base éveillée en continu.
 * Les actions d'administration vident les deux.
 */
type Kind = "list" | "detail";
export const CATALOG_TAG = "catalogue";
export const CATALOG_TTL = 86_400;
export const DETAIL_TAG = "catalogue-videos";
export const DETAIL_TTL = 7 * 86_400;

const DATE_KEY = "$date";

/** JSON conservant les dates : le cache de Next.js les transformerait en chaînes. */
export function encode(value: unknown): string {
  return JSON.stringify({ value }, function (this: Record<string, unknown>, key, v) {
    const raw = this[key];
    return raw instanceof Date ? { [DATE_KEY]: raw.toISOString() } : v;
  });
}

export function decode<T>(text: string): T {
  return (
    JSON.parse(text, (_, v) => (v && typeof v === "object" && typeof v[DATE_KEY] === "string" && Object.keys(v).length === 1 ? new Date(v[DATE_KEY]) : v)) as { value: T }
  ).value;
}

/** Enveloppe une lecture du catalogue. Les arguments (sérialisables) font partie de la clé ; une erreur n'est jamais conservée. */
export function cached<A extends unknown[], R>(name: string, read: (...args: A) => Promise<R>, kind: Kind = "list"): (...args: A) => Promise<R> {
  const options = kind === "detail" ? { tags: [DETAIL_TAG], revalidate: DETAIL_TTL } : { tags: [CATALOG_TAG], revalidate: CATALOG_TTL };
  const stored = unstable_cache(async (...args: A) => encode(await read(...args)), ["catalogue-v1", name], options);
  return cache(async (...args: A) => decode<R>(await stored(...args)));
}

/** À appeler après toute modification faite dans l'administration : effet immédiat sur tout le site. */
export function invalidateCatalog() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
  revalidateTag(DETAIL_TAG, { expire: 0 });
}

/** À appeler après une tâche planifiée : les listes sont relues, les pages vidéo gardent leur cache. */
export function invalidateLists() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
}
