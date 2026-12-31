import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AffiliateBlock } from "@/components/affiliate/affiliate-block";
import { BrowseView } from "@/components/browse/browse-view";
import { listingPage, pageMetadata } from "@/lib/seo";
import { getI18n } from "@/server/locale";
import { getBrand } from "@/server/queries/catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await getBrand(slug);
  if (!r) return {};
  const models = r.models.slice(0, 4).map((m) => m.name).join(", ");
  return pageMetadata({
    title: `${r.brand.name} : les meilleures vidéos`,
    description: `${r.brand.videoCount.toLocaleString("fr-FR")} vidéos sur ${r.brand.name} choisies et notées pour leur valeur${models ? ` : ${models}` : ""}. Essais, histoire, mécanique et documentaires.`,
    path: `/marques/${slug}`,
    page: listingPage(await searchParams).page,
    index: r.brand.videoCount >= 3,
  });
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { t } = await getI18n();
  const r = await getBrand(slug);
  if (!r || r.brand.videoCount === 0) notFound();
  return (
    <BrowseView
      path={`/marques/${slug}`}
      structuredData={{ about: { "@type": "Brand", name: r.brand.name } }}
      facts
      searchParams={await searchParams}
      fixed={{ marque: slug }}
      title={r.brand.name}
      crumbs={[{ href: "/marques", label: t.nav.brands }]}
      chips={r.models.map((m) => ({ href: `/marques/${slug}/${m.slug}`, label: m.name, count: m.videoCount }))}
      defaultSort="qualite"
      outro={<AffiliateBlock className="mt-10" subject={{ name: r.brand.name, universes: r.brand.universes }} />}
    />
  );
}
