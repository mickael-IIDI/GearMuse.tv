import { notFound } from "next/navigation";
import { ListFactsSection } from "@/components/browse/list-facts";
import { JsonLd } from "@/components/seo/json-ld";
import { FilterBar } from "@/components/video/filter-bar";
import { LoadMore } from "@/components/video/load-more";
import { VideoGrid } from "@/components/video/video-card";
import { Chips, EmptyState, PageHeader } from "@/components/ui/page-header";
import { filtersToSearchParams, parseFilters, type FilterKey, type SortKey, type VideoFilters } from "@/lib/filters";
import { breadcrumbLd, collectionLd, listingPage, videoListLd } from "@/lib/seo";
import { catalogCounts, listFacts, listVideos, PAGE_SIZE } from "@/server/queries/videos";
import Link from "@/components/ui/link";
import { LanguageResetButton } from "@/components/video-language/picker";
import { getI18n, getVideoLanguage } from "@/server/locale";

type SP = Record<string, string | string[] | undefined>;

/** Vue de liste réutilisée par toutes les pages de parcours (catégories, marques, sélections…). */
export async function BrowseView({
  path,
  searchParams,
  fixed = {},
  defaultSort,
  title,
  subtitle,
  crumbs,
  chips,
  groups,
  intro,
  outro,
  facts = false,
  description,
  structuredData,
}: {
  /** Adresse canonique de la rubrique, sans paramètre. */
  path: string;
  searchParams: SP;
  fixed?: VideoFilters;
  defaultSort?: SortKey;
  title: string;
  subtitle?: React.ReactNode;
  crumbs?: { href: string; label: string }[];
  chips?: { href: string; label: string; active?: boolean; count?: number }[];
  groups?: FilterKey[];
  intro?: React.ReactNode;
  /** Contenu affiché après la première page de vidéos, avant celles chargées au défilement. */
  outro?: React.ReactNode;
  /** Affiche les chiffres de la rubrique sous la première page (texte : titre du bloc). */
  facts?: boolean | string;
  /** Description pour les données structurées. */
  description?: string | null;
  /** Champs schema.org ajoutés à la page (ex. la chaîne présentée). */
  structuredData?: Record<string, unknown>;
}) {
  const [{ t, locale }, language] = await Promise.all([getI18n(), getVideoLanguage()]);
  const parsed = parseFilters(searchParams);
  const filters = { ...parsed.filters, ...fixed, langue: language };
  const sort = parsed.sort ?? defaultSort;
  const page = parsed.page;
  const { filtered } = listingPage(searchParams);
  // Les chiffres et les données structurées décrivent la rubrique entière, pas une sélection filtrée.
  const whole = !filtered && !language;
  const [list, counts, figures] = await Promise.all([
    listVideos({ filters, sort, page, withTotal: true }),
    catalogCounts(),
    facts && whole && page === 1 ? listFacts(fixed) : null,
  ]);
  if (page > 1 && !list.items.length) notFound();
  const query = filtersToSearchParams(filters, { tri: sort }).toString();
  // Adresse de chaque page de la liste, avec les filtres visibles dans l'URL.
  const visible = filtersToSearchParams(parsed.filters, { tri: parsed.sort });
  const pageHref = (n: number) => {
    const p = new URLSearchParams(visible);
    if (n > 1) p.set("page", String(n));
    return p.size ? `${path}?${p}` : path;
  };
  const pct = counts.published ? Math.round((counts.withDuration / counts.published) * 100) : 100;
  return (
    <>
      {whole && list.items.length > 0 && (
        <JsonLd
          graph={[
            collectionLd({ name: title, description, path: pageHref(page), mainEntity: videoListLd(list.items, { total: list.total, offset: (page - 1) * PAGE_SIZE }), extra: structuredData }),
            breadcrumbLd(crumbs ?? [], { href: path, label: title }, t.nav.home),
          ]}
        />
      )}
      <PageHeader title={title} subtitle={subtitle} crumbs={crumbs}>
        {list.total != null && <p className="mt-2 text-sm text-faint">{t.common.videos(list.total)}{page > 1 && <> · {t.common.page(page)}</>}</p>}
      </PageHeader>
      {page === 1 && intro}
      {/* Les compteurs des pastilles portent sur tout le catalogue : ils sont masqués quand une langue est choisie. */}
      {chips && <Chips items={language ? chips.map((c) => ({ ...c, count: undefined })) : chips} />}
      <FilterBar groups={groups} durationKnownPct={pct} locked={Object.keys(fixed)} />
      {list.items.length ? (
        <>
          {page > 1 && (
            <p className="mb-5">
              <Link href={pageHref(page - 1)} className="inline-flex rounded-full border border-line px-5 py-2 text-sm font-medium hover:bg-hover">← {t.common.previousPage}</Link>
            </p>
          )}
          <h2 className="sr-only">{t.common.videoList}</h2>
          <VideoGrid items={list.items} locale={locale} />
          {figures && <ListFactsSection facts={figures} title={typeof facts === "string" ? facts : title} locale={locale} />}
          {outro}
          <LoadMore key={`${query}|${page}`} endpoint="/api/videos" query={query} startPage={page + 1} initialHasMore={list.hasMore} pageHref={`${path}?${visible.size ? `${visible}&` : ""}page=`} />
        </>
      ) : (
        <EmptyState title={language ? t.videoLanguage.empty : t.filters.empty}>{language && <LanguageResetButton />}</EmptyState>
      )}
    </>
  );
}
