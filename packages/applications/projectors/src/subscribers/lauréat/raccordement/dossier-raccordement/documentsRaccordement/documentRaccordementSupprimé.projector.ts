import { DateTime } from '@potentiel-domain/common';
import { Lauréat } from '@potentiel-domain/projet';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { vérifierComplétudeDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

export const documentRaccordementSuppriméV1Projector = async ({
  payload: { identifiantProjet, référenceDossierRaccordement, suppriméLe, type },
}: Lauréat.Raccordement.DocumentRaccordementSuppriméEventV1) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const dossierMisÀJour = {
    ...dossier,
    [Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(type)]: undefined,
    miseÀJourLe: DateTime.convertirEnValueType(suppriméLe).formatter(),
  };

  await upsertProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      ...dossierMisÀJour,
      estComplet: vérifierComplétudeDossierRaccordement(dossierMisÀJour),
    },
  );
};
