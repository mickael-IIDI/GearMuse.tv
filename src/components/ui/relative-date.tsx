const cache = new Map<string, { relative: Intl.RelativeTimeFormat; long: Intl.DateTimeFormat }>();

/* Créer un formateur Intl coûte cher : un seul jeu par langue. */
function formats(locale: string) {
  const loc = locale === "en" ? "en" : "fr-FR";
  let f = cache.get(loc);
  if (!f) {
    f = {
      relative: new Intl.RelativeTimeFormat(loc, { numeric: "auto" }),
      long: new Intl.DateTimeFormat(loc, { dateStyle: "long" }),
    };
    cache.set(loc, f);
  }
  return f;
}

/** « il y a 3 ans », « hier »… */
export function relativeDate(iso: string, locale: string, now = Date.now()): string {
  const { relative } = formats(locale);
  const diff = (new Date(iso).getTime() - now) / 1000;
  const abs = Math.abs(diff);
  if (abs < 3600) return relative.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return relative.format(Math.round(diff / 3600), "hour");
  if (abs < 86400 * 30) return relative.format(Math.round(diff / 86400), "day");
  if (abs < 86400 * 365) return relative.format(Math.round(diff / (86400 * 30)), "month");
  return relative.format(Math.round(diff / (86400 * 365)), "year");
}

/** Date relative, avec la date exacte en infobulle. */
export function RelativeDate({ iso, locale }: { iso: string; locale: string }) {
  return (
    <time dateTime={iso} title={formats(locale).long.format(new Date(iso))} suppressHydrationWarning>
      {relativeDate(iso, locale)}
    </time>
  );
}
