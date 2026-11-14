import "./_env";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { sql } from "drizzle-orm";
import { PRODUCTION_URL } from "@/config/site";
import { closeDb, getDb, rows } from "@/db/client";
import { creatorSlug } from "@/lib/text";

/**
 * Exporte les chaînes qui ont une page indexable (3 vidéos publiées ou plus), pour la prise de
 * contact avec leurs auteurs. Lecture seule.
 *   npm run channels:export [-- <fichier.csv>]
 * Par défaut : .data/exports/chaines-a-contacter.csv (dossier non versionné).
 * La base lue est celle de DATABASE_URL, sinon la base locale PGlite.
 */
type Row = {
  id: number;
  name: string;
  url: string | null;
  language: string | null;
  country: string | null;
  subscriber_count: number | null;
  is_official: boolean;
  is_curated_source: boolean;
  published: number;
  picks: number;
  universes: string | null;
};

const cell = (v: string | number | null | undefined) => {
  const s = v == null ? "" : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

async function main() {
  const out = path.resolve(process.argv[2] ?? ".data/exports/chaines-a-contacter.csv");
  const db = await getDb();
  const list = rows<Row>(
    await db.execute(sql`
      select cr.id, cr.name, cr.url, cr.language, cr.country, cr.subscriber_count, cr.is_official, cr.is_curated_source,
        count(*)::int as published, count(*) filter (where v.editorial_pick)::int as picks,
        (select string_agg(x.label, ', ' order by x.n desc) from (
          select c.labels->>'fr' as label, count(distinct v2.id) as n
          from videos v2 join video_categories vc on vc.video_id = v2.id join categories c on c.id = vc.category_id and c.kind = 'universe'
          where v2.creator_id = cr.id and v2.status = 'published' group by c.id, c.labels->>'fr') x) as universes
      from creators cr join videos v on v.creator_id = cr.id and v.status = 'published'
      group by cr.id having count(*) >= 3
      order by (cr.language = 'fr') desc nulls last, count(*) desc, cr.name`),
  );
  const header = ["Chaîne", "Langue", "Pays", "Abonnés", "Vidéos retenues", "Sélections de la rédaction", "Univers", "Statut", "Chaîne YouTube", "Page GearMuse", "Contactée le", "Réponse"];
  const lines = list.map((r) =>
    [
      r.name,
      r.language,
      r.country,
      r.subscriber_count,
      r.published,
      r.picks,
      r.universes,
      r.is_official ? "officielle" : r.is_curated_source ? "suivie par la rédaction" : "",
      r.url,
      `${PRODUCTION_URL}/chaine/${creatorSlug(Number(r.id), r.name)}`,
      "",
      "",
    ].map(cell).join(";"),
  );
  await mkdir(path.dirname(out), { recursive: true });
  // BOM et point-virgule : le fichier s'ouvre directement dans un tableur en français.
  await writeFile(out, `﻿${[header.join(";"), ...lines].join("\r\n")}\r\n`, "utf8");
  const by = (code: string | null) => list.filter((r) => r.language === code).length;
  console.log(`${list.length} chaînes exportées vers ${out}`);
  console.log(`dont ${by("fr")} en français, ${by("en")} en anglais, ${list.filter((r) => r.is_official).length} officielles`);
  await closeDb();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
