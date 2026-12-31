import type { Metadata } from "next";
import { BrowseView } from "@/components/browse/browse-view";
import { listingPage, pageMetadata } from "@/lib/seo";
import { getI18n } from "@/server/locale";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const DESCRIPTION = "Le catalogue complet des vidéos sélectionnées sur les véhicules motorisés : filtres par date, durée, format, technologie, langue et qualité.";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { page } = listingPage(await searchParams);
  return pageMetadata({ title: "Toutes les vidéos auto, moto, avion et bateau", description: DESCRIPTION, path: "/videos", page });
}

export default async function AllVideosPage({ searchParams }: Props) {
  const { t, locale } = await getI18n();
  return (
    <BrowseView
      path="/videos"
      description={DESCRIPTION}
      searchParams={await searchParams}
      title={t.nav.all}
      subtitle={locale === "en" ? "Best first. Combine filters; the URL keeps them so you can share the selection." : "Les meilleures d'abord. Combinez les filtres : l'URL les conserve pour partager la sélection."}
      defaultSort="qualite"
      facts={locale === "en" ? "The catalog" : "Le catalogue"}
    />
  );
}
