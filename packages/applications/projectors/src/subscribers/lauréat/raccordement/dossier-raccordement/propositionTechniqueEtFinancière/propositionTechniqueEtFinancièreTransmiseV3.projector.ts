import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { vérifierComplétudeDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

export const propositionTechniqueEtFinancièreTransmiseV3Projector = async ({
  payload: {
    identifiantProjet,
    référenceDossierRaccordement,
    dateSignature,
    propositionTechniqueEtFinancièreSignée: { format },
    transmiseLe,
  },
}: Lauréat.Raccordement.PropositionTechniqueEtFinancièreTransmiseEvent) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const dossierMisÀJour = {
    ...dossier,
    propositionTechniqueEtFinancière: {
      dateSignature,
      document: { format },
    },
    miseÀJourLe: DateTime.convertirEnValueType(transmiseLe).formatter(),
  };

  await upsertProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      ...dossierMisÀJour,
      estComplet: vérifierComplétudeDossierRaccordement(dossierMisÀJour),
    },
  );
};
