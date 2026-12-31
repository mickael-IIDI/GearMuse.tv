import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AffiliateBlock } from "@/components/affiliate/affiliate-block";
import { BrowseView } from "@/components/browse/browse-view";
import { listingPage, pageMetadata } from "@/lib/seo";
import { getI18n } from "@/server/locale";
import { getModel } from "@/server/queries/catalog";

type Props = { params: Promise<{ slug: string; model: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug, model } = await params;
  const r = await getModel(slug, model);
  if (!r) return {};
  return pageMetadata({
    title: `${r.model.name} : les meilleures vidéos`,
    description: `${r.model.videoCount.toLocaleString("fr-FR")} vidéos sur le modèle ${r.model.name} (${r.brand.name}) choisies et notées sur 100 : essais, mécanique, restauration et histoire.`,
    path: `/marques/${slug}/${model}`,
    page: listingPage(await searchParams).page,
    index: r.model.videoCount >= 3,
  });
}

export default async function ModelPage({ params, searchParams }: Props) {
  const { slug, model } = await params;
  const { t } = await getI18n();
  const r = await getModel(slug, model);
  if (!r || r.model.videoCount === 0) notFound();
  return (
    <BrowseView
      path={`/marques/${slug}/${model}`}
      structuredData={{ about: { "@type": "Product", name: r.model.name, brand: { "@type": "Brand", name: r.brand.name } } }}
      facts
      searchParams={await searchParams}
      fixed={{ marque: slug, modele: model }}
      title={r.model.name}
      crumbs={[
        { href: "/marques", label: t.nav.brands },
        { href: `/marques/${slug}`, label: r.brand.name },
      ]}
      defaultSort="qualite"
      outro={<AffiliateBlock className="mt-10" subject={{ name: r.model.name, brand: r.brand.name, universes: r.model.universe ? [r.model.universe] : r.brand.universes }} />}
    />
  );
}
