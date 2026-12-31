import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { UNIVERSE_ICONS } from "@/components/icons";
import { VideoCard } from "@/components/video/video-card";
import { ForYouSection } from "@/components/video/for-you-section";
import { EmptyState } from "@/components/ui/page-header";
import { label } from "@/lib/i18n";
import { organizationLd, ORGANIZATION_ID, pageMetadata, WEBSITE_ID } from "@/lib/seo";
import { getI18n, getVideoLanguage } from "@/server/locale";
import { explorableSubcategories, universes } from "@/server/queries/catalog";
import { catalogCounts, listVideos, publishedLanguages, type VideoCard as Card } from "@/server/queries/videos";
import { LanguagePicker, LanguageResetButton } from "@/components/video-language/picker";
import { languageLabel } from "@/lib/languages";
import type { VideoFilters, SortKey } from "@/lib/filters";

export async function generateMetadata(): Promise<Metadata> {
  const { published } = await catalogCounts();
  return pageMetadata({
    title: `${siteConfig.name} : les meilleures vidéos auto, moto, avion et bateau`,
    absolute: true,
    description: `${published ? `${published.toLocaleString("fr-FR")} vidéos` : "Des vidéos"} sur l'automobile, la moto, l'aviation et les bateaux, choisies et notées sur 100 : essais, restaurations, documentaires, mécanique.`,
    path: "/",
  });
}

const daySeed = () => Math.floor(Date.now() / 86400000);

function Section({ title, href, items, locale, seeAll, reason, first = false }: { title: string; href?: string; items: Card[]; locale: string; seeAll: string; reason?: string; first?: boolean }) {
  if (!items.length) return null;
  return (
    <section className={`mb-12 ${first ? "" : "offscreen"}`} aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="font-display text-[21px] font-bold tracking-tight">{title}</h2>
        {href && (
          <Link href={href} className="shrink-0 text-sm font-medium text-muted hover:text-fg">
            {seeAll} →
          </Link>
        )}
      </div>
      {reason && <p className="-mt-3 mb-4 text-sm text-muted">{reason}</p>}
      <div className="video-grid">
        {items.map((v, i) => (
          <VideoCard key={v.id} v={v} locale={locale} priority={first && i === 0} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { t, locale } = await getI18n();
  const en = locale === "en";
  const seed = daySeed();
  const [counts, unis, language, { languages }] = await Promise.all([catalogCounts(), universes(), getVideoLanguage(), publishedLanguages()]);
  const languageCount = language ? (languages.find((l) => l.code === language)?.count ?? 0) : null;
  const shown = new Set<number>();
  const pick = async (filters: VideoFilters, sort: SortKey | undefined, n = 8, useSeed = false) => {
    const r = await listVideos({ filters: { ...filters, langue: language }, sort, pageSize: n + 12, seed: useSeed ? seed : undefined });
    const out = r.items.filter((v) => !shown.has(v.id)).slice(0, n);
    out.forEach((v) => shown.add(v.id));
    return out;
  };

  const moment = await pick({}, "qualite", 8, true);
  const essentials = await pick({ qualite: "incontournables" }, "qualite");
  const gems = await pick({ qualite: "pepites" }, "decouverte", 4);
  const docs = await pick({ format: "documentaire" }, "qualite", 4);
  const restorations = await pick({ format: "restauration" }, "qualite", 4);
  const innovations = await pick({ theme: "innovation" }, "qualite", 4);
  let recent = await pick({ date: "annee" }, "qualite", 4);
  if (recent.length < 4) recent = [...recent, ...(await pick({}, "date", 4 - recent.length))];
  const mostRecommended = await pick({}, "recommandation", 4);

  // « Explorer une nouvelle catégorie » : une sous-catégorie fournie, tirée au sort chaque jour.
  const subs = await explorableSubcategories();
  const exploreSub = subs.length ? subs[seed % subs.length] : null;
  const explore = exploreSub ? await pick({ sous: exploreSub.slug }, "qualite", 4) : [];

  // Identité du site pour les moteurs de recherche : nom, logo et recherche interne.
  const graph = [
      organizationLd(),
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.tagline,
        inLanguage: ["fr", "en"],
        publisher: { "@id": ORGANIZATION_ID },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${siteConfig.url}/recherche?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
  ];

  return (
    <>
      <JsonLd graph={graph} />
      <section className="relative mb-10 overflow-hidden rounded-3xl border border-line bg-elev px-6 py-8 sm:px-10 sm:py-10">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/15 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{siteConfig.name}</p>
        <h1 className="mt-2 max-w-3xl font-display text-[28px] font-bold leading-[1.15] tracking-tight sm:text-[38px]">{t.home.hero}</h1>
        <p className="mt-3 max-w-2xl text-[15.5px] text-muted">{t.home.heroSub}</p>
        <p className="mt-4 text-sm text-faint">
          {language && <>{languageLabel(language, locale)} · </>}
          {t.home.stats(languageCount ?? counts.published)}
          {!language && counts.pending > 0 && <> · {en ? `${counts.pending.toLocaleString("en")} awaiting editorial review` : `${counts.pending.toLocaleString("fr-FR")} en attente de validation éditoriale`}</>}
        </p>
        <div className="mt-5">
          <LanguagePicker size="lg" />
        </div>
        <nav aria-label={t.nav.universes} className="mt-4 flex flex-wrap gap-2">
          {unis.map((u) => {
            const Icon = UNIVERSE_ICONS[u.slug];
            return (
              <Link key={u.slug} href={`/univers/${u.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-bg/60 px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent">
                {Icon && <Icon size={18} />}
                {label(u.labels, locale)}
                {!language && <span className="text-xs text-faint">{u.videoCount}</span>}
              </Link>
            );
          })}
        </nav>
      </section>

      {!counts.published && <EmptyState title={t.home.empty} />}
      {counts.published > 0 && !moment.length && language && (
        <EmptyState title={t.videoLanguage.empty}>
          <LanguageResetButton />
        </EmptyState>
      )}

      <Section first title={t.home.moment} href="/videos" items={moment} locale={locale} seeAll={t.home.seeAll} />
      <ForYouSection />
      <Section title={t.home.essentials} href="/videos?qualite=incontournables" items={essentials} locale={locale} seeAll={t.home.seeAll} reason={en ? "Recommended by at least three different people, over time." : "Recommandées par au moins trois personnes différentes, dans la durée."} />
      <Section title={t.home.gems} href="/decouvertes" items={gems} locale={locale} seeAll={t.home.seeAll} reason={en ? "Valued by the community, but little watched on YouTube." : "Appréciées par la communauté, mais peu vues sur YouTube."} />
      <Section title={t.home.documentaries} href="/videos?format=documentaire" items={docs} locale={locale} seeAll={t.home.seeAll} />
      <Section title={t.home.restorations} href="/videos?format=restauration" items={restorations} locale={locale} seeAll={t.home.seeAll} />
      <Section title={t.home.innovations} href="/themes/innovation" items={innovations} locale={locale} seeAll={t.home.seeAll} />
      <Section title={t.home.recent} href="/videos?tri=date" items={recent} locale={locale} seeAll={t.home.seeAll} />
      <Section title={t.home.mostRecommended} href="/videos?tri=recommandation" items={mostRecommended} locale={locale} seeAll={t.home.seeAll} />
      {exploreSub && <Section title={t.home.explore(label(exploreSub.labels, locale))} href={`/univers/${exploreSub.u}/${exploreSub.slug}`} items={explore} locale={locale} seeAll={t.home.seeAll} />}

      <div className="mt-4 flex justify-center">
        <Link href="/videos" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink hover:opacity-90">
          {en ? "Browse the whole catalog" : "Parcourir tout le catalogue"}
        </Link>
      </div>
    </>
  );
}
