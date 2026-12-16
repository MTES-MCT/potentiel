import { mediator } from 'mediateur';
import { cache } from 'react';

import type { AppelOffre } from '@potentiel-domain/appel-offre';

type AO = { id: string; périodes: AppelOffre.Periode[] };

export type AppelOffresParCycle = Record<AppelOffre.Cycle | 'total', AO[]>;

export const getAppelOffresParCycle = cache(async (): Promise<AppelOffresParCycle> => {
  const appelOffres = await mediator.send<AppelOffre.ListerAppelOffreQuery>({
    type: 'AppelOffre.Query.ListerAppelOffre',
    data: {},
  });

  const parCycle = Object.groupBy(appelOffres.items, (ao) => ao.cycleAppelOffre);

  const toAO = (appelOffre: AppelOffre.AppelOffreReadModel): AO => ({
    id: appelOffre.id,
    périodes: appelOffre.periodes,
  });

  return {
    total: appelOffres.items.map(toAO),
    CRE4: (parCycle['CRE4'] ?? []).map(toAO),
    PPE2: (parCycle['PPE2'] ?? []).map(toAO),
  };
});
