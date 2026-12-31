import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const PRIVATE = ["/admin", "/api/", "/recherche", "/pour-vous", "/favoris", "/historique", "/a-regarder", "/parametres"];

/** Robots des moteurs de réponse et assistants : accès explicitement accordé, avec les mêmes limites que les autres. */
const ASSISTANTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "MistralAI-User"];

/** Robots refusés : meta-webindexer a épuisé le quota de la base fin décembre 2026 (aussi bloqué par le pare-feu Vercel). */
const REFUSED = ["meta-webindexer"];

export default function robots(): MetadataRoute.Robots {
  const allow = process.env.ALLOW_INDEXING !== "false";
  return {
    rules: allow
      ? [
          { userAgent: "*", allow: "/", disallow: PRIVATE },
          { userAgent: ASSISTANTS, allow: "/", disallow: PRIVATE },
          { userAgent: REFUSED, disallow: "/" },
        ]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
