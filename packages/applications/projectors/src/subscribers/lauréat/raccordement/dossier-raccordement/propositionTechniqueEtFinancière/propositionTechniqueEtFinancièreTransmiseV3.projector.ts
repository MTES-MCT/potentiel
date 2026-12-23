import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { estCompletDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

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
    demandeComplèteRaccordement: dossier.demandeComplèteRaccordement,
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
