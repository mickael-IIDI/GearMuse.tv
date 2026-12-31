import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BrowseView } from "@/components/browse/browse-view";
import { label } from "@/lib/i18n";
import { listingPage, pageMetadata } from "@/lib/seo";
import { getI18n } from "@/server/locale";
import { getSubcategory, subcategoriesOf } from "@/server/queries/catalog";

type Props = { params: Promise<{ slug: string; sub: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug, sub } = await params;
  const r = await getSubcategory(slug, sub);
  if (!r) return {};
  return pageMetadata({
    title: `${r.sub.labels.fr} : les meilleures vidéos (${r.universe.labels.fr})`,
    description: `${r.sub.labels.fr} : ${r.sub.videoCount.toLocaleString("fr-FR")} vidéos choisies et notées sur 100, de la mieux notée à la moins bonne, avec la durée, la chaîne et la raison de la sélection.`,
    path: `/univers/${slug}/${sub}`,
    page: listingPage(await searchParams).page,
    // Pas d'indexation des pages trop pauvres (moins de 3 vidéos).
    index: r.sub.videoCount >= 3,
  });
}

export default async function SubcategoryPage({ params, searchParams }: Props) {
  const { slug, sub } = await params;
  const { t, locale } = await getI18n();
  const r = await getSubcategory(slug, sub);
  if (!r) notFound();
  const siblings = await subcategoriesOf(r.universe.id);
  return (
    <BrowseView
      path={`/univers/${slug}/${sub}`}
      facts
      searchParams={await searchParams}
      fixed={{ univers: slug, sous: sub }}
      title={label(r.sub.labels, locale)}
      crumbs={[
        { href: "/categories", label: t.nav.categories },
        { href: `/univers/${slug}`, label: label(r.universe.labels, locale) },
      ]}
      chips={siblings.filter((s) => s.videoCount > 0).map((s) => ({ href: `/univers/${slug}/${s.slug}`, label: label(s.labels, locale), count: s.videoCount, active: s.slug === sub }))}
      defaultSort="qualite"
    />
  );
}
