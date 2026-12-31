import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/lib/seo";
import { categoryTree, brandList, playlistSummaries } from "@/server/queries/catalog";
import { catalogCounts, publishedLanguages } from "@/server/queries/videos";

export const dynamic = "force-dynamic";

/** Présentation du site pour les assistants et moteurs de réponse (format llmstxt.org), à partir des données réelles du catalogue. */
export async function GET() {
  const [counts, { languages }, tree, brands, playlists] = await Promise.all([catalogCounts(), publishedLanguages(), categoryTree(), brandList(3), playlistSummaries({ minItems: 3 })]);
  const n = (x: number) => x.toLocaleString("fr-FR").replace(/\s/g, " ");
  const link = (label: string, path: string, note?: string) => `- [${label}](${absoluteUrl(path)})${note ? ` : ${note}` : ""}`;
  const french = languages.find((l) => l.code === "fr")?.count ?? 0;
  const count = (x: number) => `${n(x)} vidéo${x > 1 ? "s" : ""}`;

  const text = [
    `# ${siteConfig.name}`,
    "",
    `> Médiathèque en français qui sélectionne, classe et note sur 100 des vidéos YouTube sur les véhicules motorisés : automobile, moto, aviation, bateaux, trains, engins et fusées. ${n(counts.published)} vidéos publiées, dont ${n(french)} en français. Accès gratuit, sans compte.`,
    "",
    "Les vidéos restent hébergées par YouTube et appartiennent à leurs auteurs. Chaque page vidéo indique le titre, la chaîne, la date, la durée, la note interne détaillée critère par critère, la raison de la sélection et, quand il y en a, les recommandations publiques qui l'appuient. Les vues ne servent jamais à augmenter une note.",
    "",
    "## Méthode",
    link("À propos et méthode", "/a-propos", "sources, critères de notation, validation humaine, questions fréquentes"),
    "",
    "## Univers",
    ...tree.universes.map((u) => link(u.labels.fr, `/univers/${u.slug}`, [count(u.videoCount), u.descriptions?.fr].filter(Boolean).join(". "))),
    "",
    "## Rubriques principales",
    ...tree.universes.flatMap((u) => u.subs.filter((s) => s.videoCount >= 10).sort((a, b) => b.videoCount - a.videoCount).slice(0, 8).map((s) => link(`${u.labels.fr} — ${s.labels.fr}`, `/univers/${u.slug}/${s.slug}`, count(s.videoCount)))),
    "",
    "## Technologies et thèmes",
    ...tree.technologies.filter((c) => c.videoCount >= 3).map((c) => link(`Propulsion ${c.labels.fr.toLowerCase()}`, `/technologies/${c.slug.replace("techno-", "")}`, count(c.videoCount))),
    ...tree.themes.filter((c) => c.videoCount >= 3).map((c) => link(c.labels.fr, `/themes/${c.slug}`, count(c.videoCount))),
    "",
    "## Marques les plus représentées",
    ...brands.slice(0, 30).map((b) => link(b.name, `/marques/${b.slug}`, count(b.videoCount))),
    "",
    "## Playlists",
    ...playlists.map((p) => link(p.titles.fr, `/playlists/${p.slug}`, [count(p.count), p.pitches?.fr].filter(Boolean).join(". "))),
    "",
    "## Autres pages",
    link("Toutes les vidéos", "/videos"),
    link("Les mieux notées", "/mieux-notees"),
    link("Découvertes", "/decouvertes", "vidéos recommandées par des passionnés mais peu vues"),
    link("Vidéos longues", "/videos/longues", "plus d'une heure"),
    link("Plan du site", "/sitemap.xml", "toutes les pages"),
    link("Contact", "/contact"),
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}
