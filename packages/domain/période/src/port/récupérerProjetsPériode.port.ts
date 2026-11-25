import type { Candidature, IdentifiantProjet } from '@potentiel-domain/projet';

export type RécupérerCandidaturesÀImporterPort = (
  instruction: Array<
    { identifiantProjet: IdentifiantProjet.RawType } & Candidature.Instruction.RawType
  >,
) => Promise<{
  démarcheId: string;
  dossiers: Array<{
    numéroDN: number;
    dépôt: Candidature.Dépôt.DeepPartial<Candidature.Dépôt.RawType>;
    détails: Record<string, string>;
  }>;
}>;
