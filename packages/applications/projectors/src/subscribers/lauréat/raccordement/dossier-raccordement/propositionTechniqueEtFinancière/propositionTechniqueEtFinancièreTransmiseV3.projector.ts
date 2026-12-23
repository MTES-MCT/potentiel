import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

import { estCompletDossierRaccordement, getDossierRaccordement } from '../_helpers/index.js';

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

  const propositionTechniqueEtFinancière = {
    dateSignature,
    document: { format },
  };

  const estComplet = estCompletDossierRaccordement({
    demandeComplèteRaccordement: {
      dateQualification: dossier.demandeComplèteRaccordement?.dateQualification,
      accuséRéception: dossier.demandeComplèteRaccordement?.accuséRéception,
    },
    propositionTechniqueEtFinancière,
    conventionDeRaccordement: dossier.conventionDeRaccordement,
    conventionDeRaccordementDirecte: dossier.conventionDeRaccordementDirecte,
  });

  await updateOneProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      propositionTechniqueEtFinancière,
      miseÀJourLe: DateTime.convertirEnValueType(transmiseLe).formatter(),
      estComplet,
    },
  );
};
