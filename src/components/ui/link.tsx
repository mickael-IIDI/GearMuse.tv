import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * Lien interne des pages publiques, sans préchargement automatique.
 *
 * Les pages sont rendues à la demande : précharger chaque lien visible coûtait 35 à 57 requêtes
 * serveur par page vue, sans accélérer la navigation. À utiliser à la place de « next/link ».
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
