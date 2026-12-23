import type { Candidature } from '@potentiel-domain/projet';

export type DossierCandidature = {
  numéroDN: number;
  dépôt: Candidature.Dépôt.DeepPartial<Candidature.Dépôt.RawType> & {
    attestationConstitutionGf?: { format: string; content: ReadableStream };
  };
  détails: Record<string, string>;
  famille?: string;
};

/**
 * On utilise la référence d'un dossier de la démarche en paramètre pour récupérer l'identifiant de la démarche.
 * L'identifiant de la démarche sera ensuite utilisé pour importer tous les dossiers en un seul appel API.
 */
export type RécupérerCandidaturesÀImporterPort = (param: {
  référenceDUnDossierDeLaDémarche: number;
}) => Promise<{
  démarcheId: string;
  dossiers: Array<DossierCandidature>;
}>;
