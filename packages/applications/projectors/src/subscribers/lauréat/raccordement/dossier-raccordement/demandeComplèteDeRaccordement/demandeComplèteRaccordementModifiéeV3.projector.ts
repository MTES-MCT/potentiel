import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import type { Event } from '@potentiel-infrastructure/pg-event-sourcing';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { vérifierComplétudeDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

export const demandeComplèteRaccordementModifiéeV3Projector = async ({
  payload: { identifiantProjet, référenceDossierRaccordement, dateQualification, accuséRéception },
  created_at,
}: Lauréat.Raccordement.DemandeComplèteRaccordementModifiéeEventV3 & Event) => {
  const dossier = await getDossierRaccordement(identifiantProjet, référenceDossierRaccordement);

  const dossierMisÀJour = {
    ...dossier,
    demandeComplèteRaccordement: {
      ...dossier.demandeComplèteRaccordement,
      dateQualification,
      ...(accuséRéception && {
        accuséRéception,
      }),
    },
    miseÀJourLe: DateTime.convertirEnValueType(created_at).formatter(),
  };

  await upsertProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      ...dossierMisÀJour,
      estComplet: vérifierComplétudeDossierRaccordement(dossierMisÀJour),
    },
  );
};
