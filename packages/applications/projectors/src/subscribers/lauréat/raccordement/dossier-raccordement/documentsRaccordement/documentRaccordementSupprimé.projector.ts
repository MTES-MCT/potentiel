import { DateTime } from '@potentiel-domain/common';
import { Lauréat } from '@potentiel-domain/projet';
import {
  type DeepUndefined,
  updateOneProjection,
} from '@potentiel-infrastructure/pg-projection-write';

import { estCompletDossierRaccordement, getDossierRaccordement } from '../_helpers/index.js';

export const documentRaccordementSuppriméV1Projector = async ({
  payload: { identifiantProjet, référenceDossierRaccordement, suppriméLe, type },
}: Lauréat.Raccordement.DocumentRaccordementSuppriméEventV1) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const champ = Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(type);

  const dossierMisÀJour = { ...dossier, [champ]: undefined };

  const estComplet = estCompletDossierRaccordement({
    demandeComplèteRaccordement: {
      accuséRéception: dossierMisÀJour.demandeComplèteRaccordement?.accuséRéception,
      dateQualification: dossierMisÀJour.demandeComplèteRaccordement?.dateQualification,
    },
    propositionTechniqueEtFinancière: dossierMisÀJour.propositionTechniqueEtFinancière,
    conventionDeRaccordement: dossierMisÀJour.conventionDeRaccordement,
    conventionDeRaccordementDirecte: dossierMisÀJour.conventionDeRaccordementDirecte,
  });

  await updateOneProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      // les projections sont stockées à plat : chaque champ du document doit être vidé explicitement
      [champ]: {
        dateSignature: undefined,
        document: { format: undefined },
      } satisfies DeepUndefined<Lauréat.Raccordement.DossierRaccordementEntity[typeof champ]>,
      miseÀJourLe: DateTime.convertirEnValueType(suppriméLe).formatter(),
      estComplet,
    },
  );
};
