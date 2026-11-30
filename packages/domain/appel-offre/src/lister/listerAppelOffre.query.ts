import { type Message, type MessageHandler, mediator } from 'mediateur';

import { type List, Where } from '@potentiel-domain/entity';

import type { AppelOffreEntity } from '../appelOffre.entity.js';

export type AppelOffreListItemReadModel = AppelOffreEntity;

export type ListerAppelOffreReadModel = {
  items: ReadonlyArray<AppelOffreListItemReadModel>;
};

export type ListerAppelOffreQuery = Message<
  'AppelOffre.Query.ListerAppelOffre',
  {
    cycles?: AppelOffreEntity['cycleAppelOffre'][];
  },
  ListerAppelOffreReadModel
>;

export type ListerAppelOffreDependencies = {
  list: List;
};

export const registerListerAppelOffreQuery = ({ list }: ListerAppelOffreDependencies) => {
  const handler: MessageHandler<ListerAppelOffreQuery> = async ({ cycles }) => {
    const result = await list<AppelOffreEntity>('appel-offre', {
      where: {
        cycleAppelOffre: Where.matchAny(cycles),
      },
      orderBy: {
        id: 'ascending',
      },
    });

    return {
      ...result,
      items: result.items,
    };
  };

  mediator.register('AppelOffre.Query.ListerAppelOffre', handler);
};
