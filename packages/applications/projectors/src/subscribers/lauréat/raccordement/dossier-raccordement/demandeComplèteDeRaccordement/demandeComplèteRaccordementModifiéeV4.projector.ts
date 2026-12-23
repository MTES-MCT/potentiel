import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

import { getDossierRaccordement } from '../_helpers/getDossierRaccordement.js';
import { estCompletDossierRaccordement } from '../_helpers/vérifierComplétudeDossierRaccordement.js';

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

  const nouvelleDemandeComplèteRaccordement = {
    dateQualification,
    ...(accuséRéception && { accuséRéception }),
  };

  const estComplet = estCompletDossierRaccordement({
    demandeComplèteRaccordement: {
      ...dossier.demandeComplèteRaccordement,
      ...nouvelleDemandeComplèteRaccordement,
    },
    propositionTechniqueEtFinancière: dossier.propositionTechniqueEtFinancière,
    conventionDeRaccordement: dossier.conventionDeRaccordement,
    conventionDeRaccordementDirecte: dossier.conventionDeRaccordementDirecte,
  });

  await updateOneProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossierRaccordement}`,
    {
      demandeComplèteRaccordement: nouvelleDemandeComplèteRaccordement,
      miseÀJourLe: DateTime.convertirEnValueType(modifiéeLe).formatter(),
      estComplet,
    },
  );
};
