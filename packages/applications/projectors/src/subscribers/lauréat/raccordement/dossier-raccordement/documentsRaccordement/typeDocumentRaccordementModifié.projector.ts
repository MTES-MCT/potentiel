import { DateTime } from '@potentiel-domain/common';
import { Lauréat } from '@potentiel-domain/projet';
import {
  type DeepUndefined,
  updateOneProjection,
} from '@potentiel-infrastructure/pg-projection-write';

import { estCompletDossierRaccordement, getDossierRaccordement } from '../_helpers/index.js';

export const typeDocumentRaccordementModifiéV1Projector = async ({
  payload: { identifiantProjet, référenceDossierRaccordement, modifiéLe, ancienType, nouveauType },
}: Lauréat.Raccordement.TypeDocumentRaccordementModifiéEventV1) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const ancienChamp = Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(ancienType);
  const nouveauChamp = Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(nouveauType);

  const document = dossier[ancienChamp];

  const dossierMisÀJour = {
    ...dossier,
    [nouveauChamp]: document,
    [ancienChamp]: undefined,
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

  await updateOneProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      [nouveauChamp]: {
        dateSignature: document?.dateSignature,
        document: { format: document?.document.format },
      },
      // les projections sont stockées à plat : chaque champ du document doit être vidé explicitement
      [ancienChamp]: {
        dateSignature: undefined,
        document: { format: undefined },
      } satisfies DeepUndefined<Lauréat.Raccordement.DossierRaccordementEntity[typeof ancienChamp]>,
      miseÀJourLe: DateTime.convertirEnValueType(modifiéLe).formatter(),
      estComplet,
    },
  );
};
