import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import type { Event } from '@potentiel-infrastructure/pg-event-sourcing';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

import { estCompletDossierRaccordement, getDossierRaccordement } from '../_helpers/index.js';

export const propositionTechniqueEtFinancièreTransmiseV2Projector = async ({
  payload: {
    identifiantProjet,
    référenceDossierRaccordement,
    dateSignature,
    propositionTechniqueEtFinancièreSignée: { format },
  },
  created_at,
}: Lauréat.Raccordement.PropositionTechniqueEtFinancièreTransmiseEventV2 & Event) => {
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
      miseÀJourLe: DateTime.convertirEnValueType(created_at).formatter(),
      estComplet,
    },
  );
};
