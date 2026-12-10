import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { Find, List } from '@potentiel-domain/entity';
import { Option } from '@potentiel-libraries/monads';

import { IdentifiantProjet } from '#projet';
import {
  type DonnéesProjetPourAchèvementJoins,
  type DonnéesProjetPourAchèvementReadModel,
  getDonnéesProjetPourAchèvementJoin,
  listerAppelsOffres,
  listerDonnéesRaccordement,
  mapToDonnéesProjetPourAchèvementReadModel,
} from '../_helpers/donnéesProjetPourAchèvement.js';
import type { AchèvementEntity } from '../achèvement.entity.js';

export type ConsulterDonnéesProjetPourAchèvementQuery = Message<
  'Lauréat.Achèvement.Query.ConsulterDonnéesProjetPourAchèvement',
  {
    identifiantProjetValue: string;
  },
  Option.Type<DonnéesProjetPourAchèvementReadModel>
>;

export type ConsulterDonnéesProjetPourAchèvementDependencies = {
  find: Find;
  list: List;
};

export const registerConsulterDonnéesProjetPourAchèvementQuery = ({
  find,
  list,
}: ConsulterDonnéesProjetPourAchèvementDependencies) => {
  const handler: MessageHandler<ConsulterDonnéesProjetPourAchèvementQuery> = async ({
    identifiantProjetValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);

    const projet = await find<AchèvementEntity, DonnéesProjetPourAchèvementJoins>(
      `achèvement|${identifiantProjet.formatter()}`,
      { join: getDonnéesProjetPourAchèvementJoin() },
    );

    if (Option.isNone(projet)) {
      return Option.none;
    }

    const { dossiers, gestionnaires } = await listerDonnéesRaccordement({
      list,
      projets: [projet],
    });
    const appelsOffres = await listerAppelsOffres({ list, projets: [projet] });

    return mapToDonnéesProjetPourAchèvementReadModel({
      projet,
      dossiers,
      gestionnaires,
      appelsOffres,
    });
  };

  mediator.register('Lauréat.Achèvement.Query.ConsulterDonnéesProjetPourAchèvement', handler);
};
