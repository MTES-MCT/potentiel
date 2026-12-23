import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import type { Event } from '@potentiel-infrastructure/pg-event-sourcing';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { estCompletDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

export const accuséRéceptionDemandeComplèteRaccordementTransmisV1Projector = async ({
  payload: { identifiantProjet, référenceDossierRaccordement, format },
  created_at,
}: Lauréat.Raccordement.AccuséRéceptionDemandeComplèteRaccordementTransmisEventV1 & Event) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const estComplet = estCompletDossierRaccordement({
    demandeComplèteRaccordement: {
      ...dossier.demandeComplèteRaccordement,
      accuséRéception: { format },
    },
    propositionTechniqueEtFinancière: dossier.propositionTechniqueEtFinancière,
    conventionDeRaccordement: dossier.conventionDeRaccordement,
    conventionDeRaccordementDirecte: dossier.conventionDeRaccordementDirecte,
  });

  await updateOneProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      demandeComplèteRaccordement: { accuséRéception: { format } },
      miseÀJourLe: DateTime.convertirEnValueType(created_at).formatter(),
      estComplet,
    },
  );
};
