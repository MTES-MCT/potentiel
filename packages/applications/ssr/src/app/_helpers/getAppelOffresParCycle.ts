import { mediator } from 'mediateur';
import { cache } from 'react';

import type { AppelOffre } from '@potentiel-domain/appel-offre';

export type AppelOffresParCycle = Record<AppelOffre.Cycle, string[]> & { total: string[] };

export const getAppelOffresParCycle = cache(async (): Promise<AppelOffresParCycle> => {
  const appelOffres = await mediator.send<AppelOffre.ListerAppelOffreQuery>({
    type: 'AppelOffre.Query.ListerAppelOffre',
    data: {},
  });

  const parCycle = Object.groupBy(appelOffres.items, (ao) => ao.cycleAppelOffre);

  return {
    total: appelOffres.items.map((appelOffre) => appelOffre.id),
    CRE4: (parCycle['CRE4'] || []).map((appelOffre) => appelOffre.id),
    PPE2: (parCycle['PPE2'] || []).map((appelOffre) => appelOffre.id),
  };
});
