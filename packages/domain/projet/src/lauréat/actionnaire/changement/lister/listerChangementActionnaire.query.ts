import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { type Joined, type List, type RangeOptions, Where } from '@potentiel-domain/entity';

import type { CandidatureEntity } from '../../../../candidature/index.js';
import { type GetScopeProjetUtilisateur, IdentifiantProjet } from '../../../../index.js';
import type { LauréatEntity } from '../../../lauréat.entity.js';
import {
  AutoritéCompétente,
  type ChangementActionnaireEntity,
  StatutChangementActionnaire,
} from '../../index.js';

type ChangementActionnaireItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  nomProjet: string;
  statut: StatutChangementActionnaire.ValueType;
  miseÀJourLe: DateTime.ValueType;
  demandéLe: DateTime.ValueType;
  nouvelActionnaire: string;
  autoritéCompétente?: AutoritéCompétente.ValueType;
};

export type ListerChangementActionnaireReadModel = {
  items: ReadonlyArray<ChangementActionnaireItemReadModel>;
  range: RangeOptions;
  total: number;
};

export type ListerChangementActionnaireQuery = Message<
  'Lauréat.Actionnaire.Query.ListerChangementActionnaire',
  {
    utilisateur: Email.RawType;
    statut?: Array<StatutChangementActionnaire.RawType>;
    appelOffre?: Array<string>;
    technologie?: Array<AppelOffre.Technologie>;
    nomProjet?: string;
    range?: RangeOptions;
  },
  ListerChangementActionnaireReadModel
>;

export type ListerChangementActionnaireDependencies = {
  list: List;
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
};

export const registerListerChangementActionnaireQuery = ({
  list,
  getScopeProjetUtilisateur,
}: ListerChangementActionnaireDependencies) => {
  const handler: MessageHandler<ListerChangementActionnaireQuery> = async ({
    statut,
    appelOffre,
    nomProjet,
    utilisateur,
    range,
    technologie,
  }) => {
    const scope = await getScopeProjetUtilisateur(Email.convertirEnValueType(utilisateur));

    const demandes = await list<ChangementActionnaireEntity, [LauréatEntity, CandidatureEntity]>(
      'changement-actionnaire',
      {
        range,
        orderBy: {
          demande: {
            demandéLe: 'descending',
          },
        },
        join: [
          {
            entity: 'lauréat',
            on: 'identifiantProjet',
            where: {
              appelOffre: appelOffre?.length ? Where.matchAny(appelOffre) : undefined,
              nomProjet: Where.like(nomProjet),
              localité: {
                région: Where.matchAny(scope.régions),
              },
            },
          },
          {
            entity: 'candidature',
            on: 'identifiantProjet',
            where: {
              technologie: technologie?.length ? Where.matchAny(technologie) : undefined,
            },
          },
        ],
        where: {
          identifiantProjet: Where.matchAny(scope.identifiantProjets),
          statut: Where.matchAny(statut),
        },
      },
    );

    return {
      ...demandes,
      items: demandes.items.map(mapToReadModel),
    };
  };

  mediator.register('Lauréat.Actionnaire.Query.ListerChangementActionnaire', handler);
};

const mapToReadModel = (
  entity: ChangementActionnaireEntity & Joined<LauréatEntity>,
): ChangementActionnaireItemReadModel => ({
  nomProjet: entity.lauréat.nomProjet,
  statut: StatutChangementActionnaire.convertirEnValueType(entity.statut),
  miseÀJourLe: DateTime.convertirEnValueType(entity.miseÀJourLe),
  identifiantProjet: IdentifiantProjet.convertirEnValueType(entity.identifiantProjet),
  demandéLe: DateTime.convertirEnValueType(entity.demande.demandéLe),
  nouvelActionnaire: entity.demande.nouvelActionnaire,
  autoritéCompétente:
    entity.autoritéCompétente && AutoritéCompétente.convertirEnValueType(entity.autoritéCompétente),
});
