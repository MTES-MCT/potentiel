import { mediator } from 'mediateur';

import type { Candidature } from '@potentiel-domain/projet';

export const getCandidaturesStatsForPériode = async (
  appelOffre: string,
  periode: string,
  estNotifiée: boolean,
) => {
  const candidatures = await mediator.send<Candidature.ListerCandidaturesQuery>({
    type: 'Candidature.Query.ListerCandidatures',
    data: {
      appelOffre: [appelOffre],
      période: periode,
    },
  });
  const restants = {
    éliminés: candidatures.items.filter((c) => !c.estNotifiée && c.statut.estÉliminé()).length,
    lauréats: candidatures.items.filter((c) => !c.estNotifiée && c.statut.estClassé()).length,
    total: candidatures.items.filter((c) => !c.estNotifiée).length,
  };

  return {
    tous: {
      éliminés: candidatures.items.filter((c) => c.statut.estÉliminé()).length,
      lauréats: candidatures.items.filter((c) => c.statut.estClassé()).length,
      total: candidatures.items.length,
    },
    restantsÀNotifierAprèsNotification: estNotifiée && restants.total ? restants : undefined,
  };
};
