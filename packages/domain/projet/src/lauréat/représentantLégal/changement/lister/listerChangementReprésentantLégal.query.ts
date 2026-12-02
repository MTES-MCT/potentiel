import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { type Joined, type List, type RangeOptions, Where } from '@potentiel-domain/entity';

import type { CandidatureEntity } from '../../../../candidature/index.js';
import { type GetScopeProjetUtilisateur, IdentifiantProjet } from '../../../../index.js';
import type { LauréatEntity } from '../../../lauréat.entity.js';
import {
  AutoritéCompétente,
  type ChangementReprésentantLégalEntity,
  StatutChangementReprésentantLégal,
} from '../../index.js';

type ChangementReprésentantLégalItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  demandéLe: DateTime.ValueType;
  nomProjet: string;
  statut: StatutChangementReprésentantLégal.ValueType;
  autoritéCompétente?: AutoritéCompétente.ValueType;
  miseÀJourLe: DateTime.ValueType;
};

export type ListerChangementReprésentantLégalReadModel = {
  items: ReadonlyArray<ChangementReprésentantLégalItemReadModel>;
  range: RangeOptions;
  total: number;
};

export type ListerChangementReprésentantLégalQuery = Message<
  'Lauréat.ReprésentantLégal.Query.ListerChangementReprésentantLégal',
  {
    utilisateur: Email.RawType;
    statut?: Array<StatutChangementReprésentantLégal.RawType>;
    appelOffre?: Array<string>;
    technologie?: Array<AppelOffre.Technologie>;
    nomProjet?: string;
    range?: RangeOptions;
  },
  ListerChangementReprésentantLégalReadModel
>;

export type ListerChangementReprésentantLégalDependencies = {
  list: List;
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
};

export const registerListerChangementReprésentantLégalQuery = ({
  list,
  getScopeProjetUtilisateur,
}: ListerChangementReprésentantLégalDependencies) => {
  const handler: MessageHandler<ListerChangementReprésentantLégalQuery> = async ({
    utilisateur,
    statut,
    appelOffre,
    nomProjet,
    technologie,
    range,
  }) => {
    const scope = await getScopeProjetUtilisateur(Email.convertirEnValueType(utilisateur));

    const demandes = await list<
      ChangementReprésentantLégalEntity,
      [LauréatEntity, CandidatureEntity]
    >('changement-représentant-légal', {
      range,
      orderBy: {
        demande: {
          demandéLe: 'descending',
        },
      },
      where: {
        identifiantProjet: Where.matchAny(scope.identifiantProjets),
        statut: Where.matchAny(statut),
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
    });

    return {
      ...demandes,
      items: demandes.items.map((demande) => mapToReadModel(demande)),
    };
  };

  mediator.register('Lauréat.ReprésentantLégal.Query.ListerChangementReprésentantLégal', handler);
};

const mapToReadModel = (
  entity: ChangementReprésentantLégalEntity & Joined<LauréatEntity>,
): ChangementReprésentantLégalItemReadModel => ({
  nomProjet: entity.lauréat.nomProjet,
  statut: StatutChangementReprésentantLégal.convertirEnValueType(entity.statut),
  miseÀJourLe: DateTime.convertirEnValueType(entity.miseÀJourLe),
  identifiantProjet: IdentifiantProjet.convertirEnValueType(entity.identifiantProjet),
  demandéLe: DateTime.convertirEnValueType(entity.demande.demandéLe),
  autoritéCompétente:
    entity.autoritéCompétente && AutoritéCompétente.convertirEnValueType(entity.autoritéCompétente),
});
