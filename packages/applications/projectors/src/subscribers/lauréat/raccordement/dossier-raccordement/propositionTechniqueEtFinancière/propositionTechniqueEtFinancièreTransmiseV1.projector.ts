import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import type { Event } from '@potentiel-infrastructure/pg-event-sourcing';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { vérifierComplétudeDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

export const propositionTechniqueEtFinancièreTransmiseV1Projector = async ({
  payload: { identifiantProjet, référenceDossierRaccordement, dateSignature },
  created_at,
}: Lauréat.Raccordement.PropositionTechniqueEtFinancièreTransmiseEventV1 & Event) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const dossierMisÀJour = {
    ...dossier,
    propositionTechniqueEtFinancière: {
      dateSignature,
      document: { format: '' },
    },
    miseÀJourLe: DateTime.convertirEnValueType(created_at).formatter(),
  };

  await upsertProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      ...dossierMisÀJour,
      estComplet: vérifierComplétudeDossierRaccordement(dossierMisÀJour),
    },
  );
};
