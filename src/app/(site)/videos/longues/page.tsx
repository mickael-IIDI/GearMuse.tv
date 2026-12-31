import type { Metadata } from "next";
import { BrowseView } from "@/components/browse/browse-view";
import { listingPage, pageMetadata } from "@/lib/seo";
import { getI18n } from "@/server/locale";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const DESCRIPTION = "Documentaires, conférences et explications de plus d'une heure sur l'automobile, l'aviation, la moto et le nautisme.";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { page } = listingPage(await searchParams);
  return pageMetadata({ title: "Documentaires et vidéos longues", description: DESCRIPTION, path: "/videos/longues", page });
}

export default async function LongVideosPage({ searchParams }: Props) {
  const { t, locale } = await getI18n();
  return (
    <BrowseView
      path="/videos/longues"
      description={DESCRIPTION}
      searchParams={await searchParams}
      fixed={{ duree: "tres-long" }}
      title={t.nav.long}
      subtitle={locale === "en" ? "Every video over an hour. Time to go deep." : "Toutes les vidéos de plus d'une heure. Le temps d'aller au fond des choses."}
      defaultSort="qualite"
      facts
    />
  );
}
