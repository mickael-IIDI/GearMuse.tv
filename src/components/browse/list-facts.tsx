import Link from "@/components/ui/link";
import { siteConfig } from "@/config/site";
import { creatorSlug } from "@/lib/text";
import type { ListFacts } from "@/server/queries/videos";

/** « En chiffres » : faits mesurés sur les vidéos publiées de la rubrique (aucune estimation). */
export function ListFactsSection({ facts: f, title, locale }: { facts: ListFacts; title: string; locale: string }) {
  if (f.total < 3) return null;
  const en = locale === "en";
  const n = (x: number) => x.toLocaleString(en ? "en" : "fr-FR");
  const years = f.firstYear && f.lastYear ? (f.firstYear === f.lastYear ? [f.firstYear] : [f.firstYear, f.lastYear]) : null;
  const date = new Intl.DateTimeFormat(en ? "en" : "fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(new Date(f.asOf));
  return (
    <section className="mt-10 max-w-4xl rounded-2xl bg-soft p-5 text-[14.5px] leading-7">
      <h2 className="font-display text-lg font-semibold">{en ? `${title} in figures` : `${title} en chiffres`}</h2>
      <p className="mt-1">
        {en ? (
          <>{siteConfig.name} has selected <strong>{n(f.total)} videos</strong> here{f.french > 0 && <>, {n(f.french)} of them in French</>}, from {n(f.channels)} YouTube channel{f.channels > 1 ? "s" : ""}{years && <>, published {years.length > 1 ? `between ${years[0]} and ${years[1]}` : `in ${years[0]}`}</>}.</>
        ) : (
          <>{siteConfig.name} a retenu ici <strong>{n(f.total)} vidéos</strong>{f.french > 0 && <>, dont {n(f.french)} en français</>}, issues de {n(f.channels)} chaîne{f.channels > 1 ? "s" : ""} YouTube{years && <> et publiées {years.length > 1 ? `entre ${years[0]} et ${years[1]}` : `en ${years[0]}`}</>}.</>
        )}{" "}
        {f.hours != null && f.hours > 0 && (en ? <>That is about {n(f.hours)} hour{f.hours > 1 ? "s" : ""} of viewing. </> : <>Cela représente environ {n(f.hours)} heure{f.hours > 1 ? "s" : ""} de visionnage. </>)}
        {f.averageScore != null && (en ? <>Their average internal score is {f.averageScore} out of 100.</> : <>Leur note interne moyenne est de {f.averageScore} sur 100.</>)}
      </p>
      {f.topChannels.length > 1 && (
        <p className="mt-2">
          {en ? "Most represented channels: " : "Chaînes les plus représentées : "}
          {f.topChannels.map((c, i) => (
            <span key={c.id}>
              {i > 0 && ", "}
              <Link href={`/chaine/${creatorSlug(c.id, c.name)}`} className="text-link underline">{c.name}</Link> ({n(c.count)})
            </span>
          ))}
          .
        </p>
      )}
      <p className="mt-2 text-xs text-muted">
        {en ? `Figures computed on ${date} from the published catalog. ` : `Chiffres calculés le ${date} à partir du catalogue publié. `}
        <Link href="/a-propos#notation" className="underline">{en ? "How videos are selected and scored" : "Comment les vidéos sont choisies et notées"}</Link>
      </p>
    </section>
  );
}
