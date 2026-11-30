import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { type Joined, type List, type RangeOptions, Where } from '@potentiel-domain/entity';

import type { CandidatureEntity } from '../../../../candidature/index.js';
import { type GetScopeProjetUtilisateur, IdentifiantProjet } from '../../../../index.js';
import type { LauréatEntity } from '../../../lauréat.entity.js';
import {
  AutoritéCompétente,
  type ChangementPuissanceEntity,
  StatutChangementPuissance,
} from '../../index.js';

type ChangementPuissanceItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  nomProjet: string;
  statut: StatutChangementPuissance.ValueType;
  miseÀJourLe: DateTime.ValueType;
  demandéLe: DateTime.ValueType;
  nouvellePuissance: number;
  unitéPuissance: string;
  autoritéCompétente?: AutoritéCompétente.ValueType;
};

export type ListerChangementPuissanceReadModel = {
  items: ReadonlyArray<ChangementPuissanceItemReadModel>;
  range: RangeOptions;
  total: number;
};

export type ListerChangementPuissanceQuery = Message<
  'Lauréat.Puissance.Query.ListerChangementPuissance',
  {
    utilisateur: Email.RawType;
    statut?: Array<StatutChangementPuissance.RawType>;
    appelOffre?: Array<string>;
    nomProjet?: string;
    autoritéCompétente?: AutoritéCompétente.RawType;
    cycles?: Array<AppelOffre.Cycle>;
    range?: RangeOptions;
  },
  ListerChangementPuissanceReadModel
>;

export type ListerChangementPuissanceDependencies = {
  list: List;
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
};

export const registerListerChangementPuissanceQuery = ({
  list,
  getScopeProjetUtilisateur,
}: ListerChangementPuissanceDependencies) => {
  const handler: MessageHandler<ListerChangementPuissanceQuery> = async ({
    statut,
    appelOffre,
    nomProjet,
    utilisateur,
    autoritéCompétente,
    cycles,
    range,
  }) => {
    const scope = await getScopeProjetUtilisateur(Email.convertirEnValueType(utilisateur));
    const demandes = await list<ChangementPuissanceEntity, [LauréatEntity, CandidatureEntity]>(
      'changement-puissance',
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
          {
            entity: 'candidature',
            on: 'identifiantProjet',
          },
        ],
        where: {
          identifiantProjet: Where.matchAny(scope.identifiantProjets),
          statut: Where.matchAny(statut),
          autoritéCompétente: Where.equal(autoritéCompétente),
        },
      },
    );
    return {
      ...demandes,
      items: demandes.items.map(mapToReadModel),
    };
  };

  mediator.register('Lauréat.Puissance.Query.ListerChangementPuissance', handler);
};

const mapToReadModel = ({
  candidature,
  lauréat,
  ...entity
}: ChangementPuissanceEntity &
  Joined<[LauréatEntity, CandidatureEntity]>): ChangementPuissanceItemReadModel => ({
  identifiantProjet: IdentifiantProjet.convertirEnValueType(entity.identifiantProjet),
  nomProjet: lauréat.nomProjet,
  statut: StatutChangementPuissance.convertirEnValueType(entity.statut),
  miseÀJourLe: DateTime.convertirEnValueType(entity.miseÀJourLe),
  demandéLe: DateTime.convertirEnValueType(entity.demande.demandéLe),
  nouvellePuissance: entity.demande.nouvellePuissance,
  unitéPuissance: candidature.unitéPuissance,
  autoritéCompétente: entity.autoritéCompétente
    ? AutoritéCompétente.convertirEnValueType(entity.autoritéCompétente)
    : undefined,
});
