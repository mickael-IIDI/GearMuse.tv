import { preconnect } from "react-dom";
import { Analytics } from "@/components/analytics/analytics";
import { Shell } from "@/components/layout/shell";
import { VideoLanguageProvider } from "@/components/video-language/provider";
import { siteConfig } from "@/config/site";
import { buildLanguageOptions } from "@/lib/languages";
import { getConsent, getI18n, getTheme, getVideoLanguage } from "@/server/locale";
import { publishedLanguages } from "@/server/queries/videos";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [theme, { locale }, current, consent, { languages, total }] = await Promise.all([getTheme(), getI18n(), getVideoLanguage(), getConsent(), publishedLanguages()]);
  // La miniature principale vient de ce serveur : la connexion est ouverte dès la lecture du HTML.
  preconnect("https://i.ytimg.com");
  return (
    <VideoLanguageProvider current={current ?? null} options={buildLanguageOptions(languages, locale, current)} total={total}>
      <Shell theme={theme}>{children}</Shell>
      {siteConfig.analyticsId && <Analytics id={siteConfig.analyticsId} initial={consent} />}
    </VideoLanguageProvider>
  );
}
