import { DateTime } from '@potentiel-domain/common';
import { Lauréat } from '@potentiel-domain/projet';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

import { estCompletDossierRaccordement } from '../_helpers/estCompletDossierRaccordement.js';
import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';

export const documentRaccordementTransmisV1Projector = async ({
  payload: {
    identifiantProjet,
    référenceDossierRaccordement,
    dateSignature,
    document,
    transmisLe,
    type,
  },
}: Lauréat.Raccordement.DocumentRaccordementTransmisEventV1) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const documentTransmis = {
    [Lauréat.Raccordement.TypeDocumentsRaccordement.mapToFieldName(type)]: {
      dateSignature,
      document,
    },
  };

  const dossierMisÀJour = { ...dossier, ...documentTransmis };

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
      ...documentTransmis,
      miseÀJourLe: DateTime.convertirEnValueType(transmisLe).formatter(),
      estComplet,
    },
  );
};
