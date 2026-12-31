import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, collectionLd, pageMetadata, videoListLd } from "@/lib/seo";
import { VideoCard } from "@/components/video/video-card";
import { EmptyState } from "@/components/ui/page-header";
import { label } from "@/lib/i18n";
import { LanguagePicker, LanguageResetButton } from "@/components/video-language/picker";
import { getI18n, getVideoLanguage } from "@/server/locale";
import { getPlaylist } from "@/server/queries/catalog";
import { Mosaic } from "@/components/video/mosaic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await getPlaylist((await params).slug);
  if (!r) return {};
  const p = r.playlist;
  return pageMetadata({
    title: p.seoTitle || `${p.titles.fr} : playlist de ${r.items.length} vidéos`,
    description: p.seoDescription || p.descriptions?.fr || p.pitches?.fr,
    path: `/playlists/${p.slug}`,
    image: r.items[0]?.thumbnailUrl,
    index: r.items.length >= 3,
  });
}

export default async function PlaylistPage({ params }: Props) {
  const { t, locale } = await getI18n();
  const en = locale === "en";
  const r = await getPlaylist((await params).slug);
  if (!r) notFound();
  const { playlist: p, items } = r;
  const language = await getVideoLanguage();
  const visible = language ? items.filter((v) => v.language === language) : items;
  const minutes = visible.length && visible.every((v) => v.durationSeconds != null) ? Math.round(visible.reduce((s, v) => s + (v.durationSeconds ?? 0), 0) / 60) : null;
  const path = `/playlists/${p.slug}`;
  const graph = [
    collectionLd({ name: p.titles.fr, description: p.descriptions?.fr, path, mainEntity: videoListLd(items, { total: items.length }) }),
    breadcrumbLd([{ href: "/playlists", label: t.nav.playlists }], { href: path, label: p.titles.fr }, t.nav.home),
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <header className="mb-8 flex flex-col gap-6 md:flex-row">
        <div className="w-full shrink-0 md:w-[360px]">
          <Mosaic covers={items.slice(0, 4).map((v) => ({ thumbnailUrl: v.thumbnailUrl, externalId: v.externalId }))} />
        </div>
        <div className="min-w-0">
          <nav className="mb-2 text-[13px] text-muted"><Link href="/playlists" className="hover:text-fg">{t.nav.playlists}</Link></nav>
          <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight">{label(p.titles, locale)}</h1>
          <p className="mt-1 text-sm text-faint">
            {p.curatedBy ?? (en ? "Editorial" : "Rédaction")} · {t.common.videos(visible.length)}{minutes ? ` · ${t.common.minutes(minutes)}` : ""}
            {p.kind === "smart" ? (en ? " · updated automatically from the catalog" : " · mise à jour automatiquement à partir du catalogue") : ""}
          </p>
          {p.descriptions && <p className="mt-3 max-w-2xl text-[15px] text-muted">{label(p.descriptions, locale)}</p>}
          <div className="mt-4">
            <LanguagePicker />
          </div>
        </div>
      </header>
      {visible.length > 0 && <h2 className="sr-only">{t.common.videoList}</h2>}
      {visible.length ? (
        <ol className="video-rows flex max-w-5xl flex-col gap-5">
          {visible.map((v, i) => (
            <li key={v.id} className="flex gap-4">
              <span className="w-6 shrink-0 pt-2 text-right font-display text-lg font-semibold text-faint tabular-nums">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <VideoCard v={{ ...v, editorialSummary: v.note ?? v.editorialSummary }} locale={locale} variant="row" />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState title={language && items.length ? t.videoLanguage.empty : t.common.none}>{language && items.length > 0 && <LanguageResetButton />}</EmptyState>
      )}
    </>
  );
}
