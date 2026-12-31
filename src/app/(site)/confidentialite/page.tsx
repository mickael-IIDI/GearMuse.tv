import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "@/components/ui/link";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/ui/page-header";
import { affiliateEnabled, serverAffiliateEnv } from "@/lib/affiliates";

export const metadata: Metadata = pageMetadata({ title: "Politique de confidentialité", description: `Données stockées, mesure d'audience, lecteur YouTube, cookies et droits des visiteurs de ${siteConfig.name}.`, path: "/confidentialite" });

export default function PrivacyPage() {
  const contact = siteConfig.contactEmail;
  const analytics = siteConfig.analyticsId;
  return (
    <div className="max-w-3xl">
      <PageHeader title="Politique de confidentialité" subtitle="Dernière mise à jour : 31 décembre 2026." />
      <div className="prose-text text-[15px] leading-7 text-fg/90">
        <h2>Principes</h2>
        <p>{siteConfig.name} fonctionne sans compte utilisateur et sans outil publicitaire. {analytics ? "La mesure d'audience n'est activée qu'avec votre accord. Nous ne vendons aucune donnée personnelle." : "Aucune mesure d'audience tierce n'est utilisée. Nous ne vendons ni ne partageons aucune donnée personnelle."}</p>

        <h2>Données stockées dans votre navigateur</h2>
        <p>
          Vos favoris, votre historique, votre liste « À regarder plus tard », vos préférences et trois cookies d&apos;interface (thème, langue de l&apos;interface et langue des vidéos) sont enregistrés localement sur votre appareil.
          Ils sont strictement nécessaires aux fonctions que vous utilisez et ne nécessitent pas de consentement préalable. Vous pouvez les exporter, les importer ou les effacer depuis les <Link href="/parametres">Paramètres</Link>.
        </p>

        {analytics && (
          <>
            <h2 id="mesure">Mesure d&apos;audience</h2>
            <p>
              Si vous l&apos;acceptez, nous utilisons Google Analytics 4 pour connaître la fréquentation du site : pages vues, défilement, recherches faites sur le site, clics vers d&apos;autres sites, provenance, type d&apos;appareil et zone géographique approximative.
              Tant que vous n&apos;avez pas accepté, rien n&apos;est demandé à Google : ni script, ni cookie, ni requête.
            </p>
            <ul>
              <li><strong>Base légale :</strong> votre consentement.</li>
              <li><strong>Cookies :</strong> <code>_ga</code> et <code>_ga_*</code>, conservés 13 mois au plus. Votre choix est conservé six mois dans le cookie <code>mesure_audience</code>.</li>
              <li><strong>Conservation par Google :</strong> 2 mois pour le détail des visites, 14 mois pour les données liées à l&apos;identifiant du cookie ; au-delà, seules des statistiques globales sont gardées.</li>
              <li><strong>Destinataire :</strong> Google, qui peut traiter ces données aux États-Unis. Les signaux publicitaires et la personnalisation des annonces sont désactivés.</li>
              <li><strong>Changer d&apos;avis :</strong> à tout moment avec « Gérer les cookies » dans le menu, ou dans les <Link href="/parametres">Paramètres</Link>. Un refus efface les cookies de mesure déjà déposés.</li>
            </ul>
            <p>
              En savoir plus : <a href="https://policies.google.com/technologies/partner-sites?hl=fr" target="_blank" rel="noopener noreferrer">comment Google utilise les données des sites partenaires</a>.
            </p>
          </>
        )}

        <h2>Recommandations</h2>
        <p>Pour calculer la page « Pour vous », votre navigateur envoie au serveur une liste d&apos;identifiants de vidéos et vos préférences. Ces données sont traitées à la volée pour produire la réponse, puis oubliées : elles ne sont ni enregistrées ni journalisées.</p>

        <h2>Lecteur YouTube</h2>
        <p>
          Les vidéos sont lues avec le lecteur officiel de YouTube en mode « confidentialité renforcée » (youtube-nocookie.com). Le lecteur n&apos;est chargé que lorsque vous lancez la lecture
          (sauf si vous activez le chargement automatique dans les Paramètres). À ce moment, Google peut déposer des cookies et collecter des données selon ses propres règles :{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Règles de confidentialité de Google</a>.
        </p>
        <p>
          Ce site utilise les services d&apos;API de YouTube. En les utilisant, vous acceptez les <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">conditions d&apos;utilisation de YouTube</a>.
          Les miniatures sont chargées depuis les serveurs de YouTube (i.ytimg.com).
        </p>

        {affiliateEnabled(serverAffiliateEnv()) && (
          <>
            <h2>Liens affiliés</h2>
            <p>
              Certaines pages proposent des liens vers des marchands, signalés par la mention « Liens affiliés » (voir <Link href="/a-propos#affiliation">À propos</Link>). Ce sont de simples liens : ils ne chargent aucun script, image ni cookie sur ce site.
              Si vous cliquez, le marchand reçoit un identifiant indiquant que vous venez de {siteConfig.name} et peut déposer ses propres cookies, selon ses règles de confidentialité. Nous ne lui transmettons aucune donnée vous concernant.
            </p>
          </>
        )}

        <h2>Formulaires</h2>
        <p>
          Lorsque vous proposez une vidéo ou signalez un contenu, nous conservons le message, l&apos;éventuel moyen de contact que vous indiquez et une empreinte non réversible de votre adresse IP (protection contre les abus).
          Ces données servent uniquement à traiter votre demande et sont supprimées au plus tard 12 mois après son traitement.
        </p>

        <h2>Journaux techniques</h2>
        <p>Notre hébergeur peut conserver des journaux techniques (adresse IP, date, page demandée) pendant une durée limitée, pour la sécurité et le bon fonctionnement du service.</p>

        <h2>Vos droits</h2>
        <p>
          Conformément au RGPD, vous disposez de droits d&apos;accès, de rectification, d&apos;effacement, d&apos;opposition et de limitation.
          {contact ? <> Écrivez-nous à <a href={`mailto:${contact}`}>{contact}</a>.</> : " Utilisez la page Contact."} Vous pouvez aussi saisir la CNIL (cnil.fr).
        </p>
      </div>
    </div>
  );
}
