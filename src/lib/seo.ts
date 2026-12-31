import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { parseFilters } from "@/lib/filters";
import { truncate } from "@/lib/text";

type SP = Record<string, string | string[] | undefined>;

const DEFAULT_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: `${siteConfig.name} — ${siteConfig.tagline}` };

/** Adresse absolue d'un chemin du site. */
export const absoluteUrl = (path: string) => (path === "/" ? siteConfig.url : `${siteConfig.url}${path}`);

/**
 * Page de liste demandée : la page 1 et les pages suivantes sont indexables avec leur propre adresse ;
 * une liste filtrée ou triée renvoie à l'adresse sans paramètre.
 */
export function listingPage(sp: SP): { page: number; filtered: boolean } {
  const { filters, sort, page } = parseFilters(sp);
  const filtered = Object.keys(filters).length > 0 || sort !== undefined;
  return { page: filtered ? 1 : page, filtered };
}

/** Métadonnées communes : titre, description, adresse canonique et aperçu de partage cohérents entre eux. */
export function pageMetadata(o: {
  title: string;
  description?: string | null;
  path: string;
  /** Titre complet, sans le suffixe « · GearMuse ». */
  absolute?: boolean;
  image?: string | null;
  index?: boolean;
  page?: number;
  openGraph?: Metadata["openGraph"];
}): Metadata {
  const page = o.page ?? 1;
  const title = page > 1 ? `${o.title} — page ${page}` : o.title;
  const description = o.description ? truncate(o.description.replace(/\s+/g, " ").trim(), 165) : undefined;
  const path = page > 1 ? `${o.path}?page=${page}` : o.path;
  return {
    title: o.absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: siteConfig.name, locale: "fr_FR", url: path, title, description, images: [o.image ? { url: o.image } : DEFAULT_IMAGE], ...o.openGraph } as Metadata["openGraph"],
    ...(o.index === false ? { robots: { index: false, follow: true } } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* Données structurées (schema.org)                                     */
/* ------------------------------------------------------------------ */

export type Crumb = { href: string; label: string };
type Ld = Record<string, unknown>;

export const ORGANIZATION_ID = `${siteConfig.url}/#organization`;
export const WEBSITE_ID = `${siteConfig.url}/#website`;

export function organizationLd(): Ld {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.tagline,
    logo: { "@type": "ImageObject", url: absoluteUrl("/brand/icon-512.png"), width: 512, height: 512 },
    ...(siteConfig.publisher ? { legalName: siteConfig.publisher } : {}),
    ...(siteConfig.contactEmail ? { contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: siteConfig.contactEmail, availableLanguage: ["fr", "en"] } } : {}),
  };
}

/** Fil d'Ariane : l'accueil est ajouté en tête, la page courante en dernier. */
export function breadcrumbLd(crumbs: Crumb[], current: Crumb, home = "Accueil"): Ld {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ href: "/", label: home }, ...crumbs, current].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: absoluteUrl(c.href) })),
  };
}

export function videoListLd(items: { slug: string; title: string }[], o: { total?: number | null; offset?: number } = {}): Ld {
  return {
    "@type": "ItemList",
    ...(o.total != null ? { numberOfItems: o.total } : {}),
    itemListElement: items.map((v, i) => ({ "@type": "ListItem", position: (o.offset ?? 0) + i + 1, url: absoluteUrl(`/video/${v.slug}`), name: v.title })),
  };
}

export function collectionLd(o: { name: string; description?: string | null; path: string; mainEntity?: Ld; extra?: Ld }): Ld {
  return {
    "@type": "CollectionPage",
    "@id": absoluteUrl(o.path),
    url: absoluteUrl(o.path),
    name: o.name,
    ...(o.description ? { description: o.description } : {}),
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    ...(o.mainEntity ? { mainEntity: o.mainEntity } : {}),
    ...o.extra,
  };
}
