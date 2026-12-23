import { DateTime } from '@potentiel-domain/common';
import { Lauréat } from '@potentiel-domain/projet';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

import { estCompletDossierRaccordement, getDossierRaccordement } from '../_helpers/index.js';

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
  };

  const estComplet = estCompletDossierRaccordement({
    demandeComplèteRaccordement: {
      dateQualification: dossierMisÀJour.demandeComplèteRaccordement?.dateQualification,
      accuséRéception: dossierMisÀJour.demandeComplèteRaccordement?.accuséRéception,
    },
    propositionTechniqueEtFinancière: dossierMisÀJour.propositionTechniqueEtFinancière,
    conventionDeRaccordement: dossierMisÀJour.conventionDeRaccordement,
    conventionDeRaccordementDirecte: dossierMisÀJour.conventionDeRaccordementDirecte,
  });

  await upsertProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      ...dossier,
      [Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(nouveauType)]: document,
      [Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(ancienType)]: undefined,
      estComplet,
      miseÀJourLe: DateTime.convertirEnValueType(modifiéLe).formatter(),
    },
  );
};
