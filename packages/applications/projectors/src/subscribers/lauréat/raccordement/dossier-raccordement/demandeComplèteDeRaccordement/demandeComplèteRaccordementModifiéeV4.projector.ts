import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { vérifierComplétudeDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

export const demandeComplèteRaccordementModifiéeV4Projector = async ({
  payload: {
    identifiantProjet,
    référenceDossierRaccordement,
    dateQualification,
    accuséRéception,
    modifiéeLe,
  },
}: Lauréat.Raccordement.DemandeComplèteRaccordementModifiéeEvent) => {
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
    miseÀJourLe: DateTime.convertirEnValueType(modifiéeLe).formatter(),
  };

  await upsertProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      ...dossierMisÀJour,
      estComplet: vérifierComplétudeDossierRaccordement(dossierMisÀJour),
    },
  );
};
