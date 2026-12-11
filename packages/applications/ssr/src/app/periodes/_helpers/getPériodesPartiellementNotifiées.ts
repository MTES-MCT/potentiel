import { mediator } from 'mediateur';

import type { Période } from '@potentiel-domain/periode';
import type { Candidature } from '@potentiel-domain/projet';

/**
 * Périodes notifiées, avec au moins un candidat non notifié
 **/
export async function getPériodesPartiellementNotifiées(appelOffre: string | undefined) {
  const candidats = await mediator.send<Candidature.ListerCandidaturesQuery>({
    type: 'Candidature.Query.ListerCandidatures',
    data: {
      estNotifiée: false,
      appelOffre: appelOffre ? [appelOffre] : undefined,
    },
  });
  const identifiantsPériodes = [
    ...new Set(
      candidats.items.map(
        ({ identifiantProjet }): Période.IdentifiantPériode.RawType =>
          `${identifiantProjet.appelOffre}#${identifiantProjet.période}`,
      ),
    ),
  ];

  const nouvellesPériodes = await mediator.send<Période.ListerPériodesQuery>({
    type: 'Période.Query.ListerPériodes',
    data: {
      identifiantsPériodes,
      estNotifiée: true,
    },
  });

  return nouvellesPériodes.items;
}
