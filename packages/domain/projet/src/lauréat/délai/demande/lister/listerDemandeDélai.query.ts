import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { type Joined, type List, type RangeOptions, Where } from '@potentiel-domain/entity';

import { type GetScopeProjetUtilisateur, IdentifiantProjet } from '../../../../index.js';
import type { LauréatEntity } from '../../../lauréat.entity.js';
import { AutoritéCompétente, MotifDemandeDélai, StatutDemandeDélai } from '../../index.js';
import type { DemandeDélaiEntity } from '../demandeDélai.entity.js';

type DemandeDélaiItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  nomProjet: string;
  statut: StatutDemandeDélai.ValueType;
  miseÀJourLe: DateTime.ValueType;
  demandéLe: DateTime.ValueType;
  nombreDeMois: number;
  autoritéCompétente?: AutoritéCompétente.ValueType;
  motif: MotifDemandeDélai.ValueType;
};

export type ListerDemandeDélaiReadModel = {
  items: ReadonlyArray<DemandeDélaiItemReadModel>;
  range: RangeOptions;
  total: number;
};

export type ListerDemandeDélaiQuery = Message<
  'Lauréat.Délai.Query.ListerDemandeDélai',
  {
    utilisateur: Email.RawType;
    statuts?: StatutDemandeDélai.RawType[];
    identifiantProjet?: IdentifiantProjet.RawType;
    appelOffre?: Array<string>;
    nomProjet?: string;
    autoritéCompétente?: AutoritéCompétente.RawType;
    motif?: MotifDemandeDélai.RawType;
    cycles?: Array<AppelOffre.Cycle>;
    range?: RangeOptions;
  },
  ListerDemandeDélaiReadModel
>;

export type ListerDemandeDélaiDependencies = {
  list: List;
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
};

export const registerListerDemandeDélaiQuery = ({
  list,
  getScopeProjetUtilisateur,
}: ListerDemandeDélaiDependencies) => {
  const handler: MessageHandler<ListerDemandeDélaiQuery> = async ({
    statuts,
    appelOffre,
    nomProjet,
    utilisateur,
    range,
    identifiantProjet,
    autoritéCompétente,
    motif,
    cycles,
  }) => {
    const scope = await getScopeProjetUtilisateur(Email.convertirEnValueType(utilisateur), {
      identifiantProjets: identifiantProjet && [identifiantProjet],
    });

    const demandes = await list<DemandeDélaiEntity, LauréatEntity>('demande-délai', {
      range,
      orderBy: {
        demande: {
          demandéLe: 'descending',
        },
      },
      join: {
        entity: 'lauréat',
        on: 'identifiantProjet',
        where: {
          appelOffre: appelOffre?.length
            ? Where.matchAny(appelOffre)
            : cycles?.length === 1
              ? cycles.includes('PPE2')
                ? Where.like('PPE2')
                : Where.notLike('PPE2')
              : undefined,
          nomProjet: Where.like(nomProjet),
          localité: {
            région: Where.matchAny(scope.régions),
          },
        },
      },
      where: {
        identifiantProjet: Where.matchAny(scope.identifiantProjets),
        statut: Where.matchAny(statuts),
        autoritéCompétente: Where.equal(autoritéCompétente),
        demande: {
          motif: Where.equal(motif),
        },
      },
    });

    return {
      ...demandes,
      items: demandes.items.map(mapToReadModel),
    };
  };

  mediator.register('Lauréat.Délai.Query.ListerDemandeDélai', handler);
};

const mapToReadModel = ({
  identifiantProjet,
  statut,
  miseÀJourLe,
  autoritéCompétente,
  demande: { demandéLe, nombreDeMois, motif },
  lauréat: { nomProjet },
}: DemandeDélaiEntity & Joined<LauréatEntity>): DemandeDélaiItemReadModel => ({
  nomProjet,
  statut: StatutDemandeDélai.convertirEnValueType(statut),
  miseÀJourLe: DateTime.convertirEnValueType(miseÀJourLe),
  identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
  demandéLe: DateTime.convertirEnValueType(demandéLe),
  nombreDeMois,
  autoritéCompétente: autoritéCompétente
    ? AutoritéCompétente.convertirEnValueType(autoritéCompétente)
    : undefined,
  motif: MotifDemandeDélai.convertirEnValueType(motif),
});
