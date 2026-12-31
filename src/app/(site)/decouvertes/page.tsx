import type { Metadata } from "next";
import { BrowseView } from "@/components/browse/browse-view";
import { listingPage, pageMetadata } from "@/lib/seo";
import { getI18n } from "@/server/locale";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const DESCRIPTION = "Des vidéos auto, moto, avion et bateau recommandées par des passionnés mais peu vues sur YouTube : la face cachée du catalogue.";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { page } = listingPage(await searchParams);
  return pageMetadata({ title: "Découvertes et pépites méconnues", description: DESCRIPTION, path: "/decouvertes", page });
}

export default async function DiscoveriesPage({ searchParams }: Props) {
  const { t, locale } = await getI18n();
  const en = locale === "en";
  return (
    <BrowseView
      path="/decouvertes"
      description={DESCRIPTION}
      searchParams={await searchParams}
      fixed={{ qualite: "pepites" }}
      title={t.nav.discoveries}
      subtitle={en ? "Recommended by enthusiasts, little watched on YouTube. Requires view counts: videos without known views are not shown here." : "Recommandées par des passionnés, peu vues sur YouTube. Nécessite le nombre de vues : les vidéos sans statistiques connues n'apparaissent pas ici."}
      defaultSort="decouverte"
      facts
    />
  );
}
