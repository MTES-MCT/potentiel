import { mediator } from 'mediateur';
import { cache } from 'react';

import type { AppelOffre } from '@potentiel-domain/appel-offre';

export const getAppelOffresIdParCycle = cache(
  async (): Promise<Record<AppelOffre.Cycle | 'total', string[]>> => {
    const appelOffres = await mediator.send<AppelOffre.ListerAppelOffreQuery>({
      type: 'AppelOffre.Query.ListerAppelOffre',
      data: {},
    });

    const parCycle = Object.groupBy(appelOffres.items, (ao) => ao.cycleAppelOffre);

    return {
      total: appelOffres.items.map((ao) => ao.id),
      CRE4: (parCycle['CRE4'] ?? []).map((ao) => ao.id),
      PPE2: (parCycle['PPE2'] ?? []).map((ao) => ao.id),
    };
  },
);
