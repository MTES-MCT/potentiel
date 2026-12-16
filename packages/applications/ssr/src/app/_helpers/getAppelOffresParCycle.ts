import { mediator } from 'mediateur';
import { cache } from 'react';

import type { AppelOffre } from '@potentiel-domain/appel-offre';

export type AppelOffresParCycle = Record<AppelOffre.Cycle | 'total', string[]>;

export const getAppelOffresParCycle = cache(async (): Promise<AppelOffresParCycle> => {
  const appelOffres = await mediator.send<AppelOffre.ListerAppelOffreQuery>({
    type: 'AppelOffre.Query.ListerAppelOffre',
    data: {},
  });

  const parCycle = Object.groupBy(appelOffres.items, (ao) => ao.cycleAppelOffre);

  return {
    total: appelOffres.items.map(toAppelOffreId),
    CRE4: (parCycle['CRE4'] ?? []).map(toAppelOffreId),
    PPE2: (parCycle['PPE2'] ?? []).map(toAppelOffreId),
  };
});

const toAppelOffreId = (appelOffre: AppelOffre.AppelOffreReadModel): string => appelOffre.id;
