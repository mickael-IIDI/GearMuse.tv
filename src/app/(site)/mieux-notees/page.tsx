import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { BrowseView } from "@/components/browse/browse-view";
import { listingPage, pageMetadata } from "@/lib/seo";
import { getI18n } from "@/server/locale";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const DESCRIPTION = "Les vidéos ayant obtenu les meilleures notes qualitatives internes : pertinence, profondeur technique, recommandations indépendantes et valeur durable.";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { page } = listingPage(await searchParams);
  return pageMetadata({ title: "Les vidéos les mieux notées", description: DESCRIPTION, path: "/mieux-notees", page });
}

export default async function TopRatedPage({ searchParams }: Props) {
  const { t, locale } = await getI18n();
  const en = locale === "en";
  return (
    <BrowseView
      path="/mieux-notees"
      description={DESCRIPTION}
      searchParams={await searchParams}
      title={t.nav.topRated}
      subtitle={
        <>
          {en ? "Sorted by our internal quality score (0–100). " : "Triées par notre note qualitative interne (0 à 100). "}
          <Link href="/a-propos#notation" className="text-link underline">{en ? "How is it computed?" : "Comment est-elle calculée ?"}</Link>
        </>
      }
      defaultSort="qualite"
    />
  );
}
