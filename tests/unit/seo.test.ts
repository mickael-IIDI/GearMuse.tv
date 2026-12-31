import { describe, expect, it } from "vitest";
import { relativeDate } from "@/components/ui/relative-date";
import { siteConfig } from "@/config/site";
import { analyticsCookieNames, cookieDomains, measurementId, parseConsent } from "@/lib/consent";
import { breadcrumbLd, listingPage, pageMetadata, videoListLd } from "@/lib/seo";
import { smallThumbnail } from "@/lib/text";

describe("métadonnées", () => {
  it("donne à chaque page de liste sa propre adresse, partagée par l'aperçu", () => {
    const m = pageMetadata({ title: "Moto", description: "Des vidéos.", path: "/univers/moto", page: 3 });
    expect(m.title).toBe("Moto — page 3");
    expect(m.alternates?.canonical).toBe("/univers/moto?page=3");
    expect(m.openGraph).toMatchObject({ url: "/univers/moto?page=3", title: "Moto — page 3" });
    expect(m.robots).toBeUndefined();
    expect(pageMetadata({ title: "Moto", path: "/univers/moto" }).alternates?.canonical).toBe("/univers/moto");
  });

  it("n'indexe pas une page signalée comme trop pauvre et coupe les descriptions longues", () => {
    const m = pageMetadata({ title: "X", description: "mot ".repeat(100), path: "/x", index: false });
    expect(m.robots).toEqual({ index: false, follow: true });
    expect(m.description!.length).toBeLessThanOrEqual(165);
  });

  it("ramène une liste filtrée ou triée à l'adresse de la rubrique", () => {
    expect(listingPage({ page: "4" })).toEqual({ page: 4, filtered: false });
    expect(listingPage({ page: "4", format: "essai" })).toEqual({ page: 1, filtered: true });
    expect(listingPage({ tri: "date" })).toEqual({ page: 1, filtered: true });
    expect(listingPage({ page: "abc", inconnu: "x" })).toEqual({ page: 1, filtered: false });
  });
});

describe("données structurées", () => {
  it("numérote le fil d'Ariane depuis l'accueil", () => {
    const items = breadcrumbLd([{ href: "/marques", label: "Marques" }], { href: "/marques/porsche", label: "Porsche" }).itemListElement as { position: number; item: string }[];
    expect(items.map((i) => [i.position, i.item])).toEqual([[1, siteConfig.url], [2, `${siteConfig.url}/marques`], [3, `${siteConfig.url}/marques/porsche`]]);
  });

  it("poursuit la numérotation sur les pages suivantes", () => {
    const list = videoListLd([{ slug: "a", title: "A" }], { total: 80, offset: 36 });
    expect(list).toMatchObject({ numberOfItems: 80, itemListElement: [{ position: 37, name: "A" }] });
  });
});

describe("consentement à la mesure d'audience", () => {
  it("n'accepte qu'un identifiant GA4 bien formé", () => {
    expect(measurementId(" g-ab12cd34ef ")).toBe("G-AB12CD34EF");
    for (const bad of [undefined, "", "GTM-ABC123", "UA-1234-5", "G-ABC123;alert(1)"]) expect(measurementId(bad)).toBeNull();
  });

  it("considère toute autre valeur comme une absence de choix", () => {
    expect(parseConsent("granted")).toBe("granted");
    expect(parseConsent("denied")).toBe("denied");
    expect(parseConsent("oui")).toBeNull();
    expect(parseConsent(undefined)).toBeNull();
  });

  it("retrouve les cookies d'Analytics et leurs domaines possibles", () => {
    expect(analyticsCookieNames("theme=dark; _ga=GA1.1.1; _ga_AB12=GS2; mesure_audience=granted; x_ga=1")).toEqual(["_ga", "_ga_AB12"]);
    expect(cookieDomains("www.gearmuse.tv")).toEqual([null, ".www.gearmuse.tv", ".gearmuse.tv"]);
    expect(cookieDomains("localhost")).toEqual([null]);
  });
});

describe("affichage des cartes", () => {
  it("choisit la petite miniature officielle sans toucher aux autres adresses", () => {
    expect(smallThumbnail({ externalId: "mxDSiwqM2nw", thumbnailUrl: "https://i.ytimg.com/vi/mxDSiwqM2nw/hqdefault.jpg" })).toBe("https://i.ytimg.com/vi/mxDSiwqM2nw/mqdefault.jpg");
    expect(smallThumbnail({ externalId: "mxDSiwqM2nw", thumbnailUrl: null })).toBe("https://i.ytimg.com/vi/mxDSiwqM2nw/mqdefault.jpg");
    expect(smallThumbnail({ externalId: "x", thumbnailUrl: "https://exemple.fr/a.jpg" })).toBe("https://exemple.fr/a.jpg");
  });

  it("exprime les dates par rapport à maintenant", () => {
    const now = Date.parse("2026-12-31T12:00:00Z");
    expect(relativeDate("2026-12-30T12:00:00Z", "fr", now)).toBe("hier");
    expect(relativeDate("2023-12-31T12:00:00Z", "fr", now)).toBe("il y a 3 ans");
    expect(relativeDate("2023-12-31T12:00:00Z", "en", now)).toBe("3 years ago");
  });
});
