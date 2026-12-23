import { DateTime } from '@potentiel-domain/common';
import { Lauréat } from '@potentiel-domain/projet';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { vérifierComplétudeDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

export const typeDocumentRaccordementModifiéV1Projector = async ({
  payload: { identifiantProjet, référenceDossierRaccordement, modifiéLe, ancienType, nouveauType },
}: Lauréat.Raccordement.TypeDocumentRaccordementModifiéEventV1) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const document =
    dossier[Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(ancienType)];

  const dossierMisÀJour = {
    ...dossier,
    [Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(nouveauType)]: document,
    [Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(ancienType)]: undefined,
    miseÀJourLe: DateTime.convertirEnValueType(modifiéLe).formatter(),
  };

  await upsertProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      ...dossierMisÀJour,
      estComplet: vérifierComplétudeDossierRaccordement(dossierMisÀJour),
    },
  );
};
