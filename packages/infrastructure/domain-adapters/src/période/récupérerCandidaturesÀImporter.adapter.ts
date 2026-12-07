import { InvalidOperationError } from '@potentiel-domain/core';
import type { Période } from '@potentiel-domain/periode';
import {
  getDémarcheAvecDossiers,
  getDémarcheIdParDossier,
} from '@potentiel-infrastructure/dn-api-client';
import { Option } from '@potentiel-libraries/monads';

export const récupérerCandidaturesÀImporterAdapter: Période.RécupérerCandidaturesÀImporterPort =
  async ({ référenceDUnDossierDeLaDémarche }) => {
    const démarcheId = await getDémarcheIdParDossier(référenceDUnDossierDeLaDémarche);

    if (Option.isNone(démarcheId)) {
      throw new InvalidOperationError(`La démarche est introuvable`);
    }

    const dossiers = await getDémarcheAvecDossiers(démarcheId);

    if (Option.isNone(dossiers)) {
      throw new InvalidOperationError(
        `Impossible de récupérer les dossiers de la démarche ${démarcheId.toString()}`,
      );
    }

    return { démarcheId: démarcheId.toString(), dossiers };
  };
