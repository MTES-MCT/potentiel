import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { type Joined, type List, type RangeOptions, Where } from '@potentiel-domain/entity';

import type { GetScopeProjetUtilisateur } from '../../../getScopeProjetUtilisateur.port.js';
import { type Candidature, IdentifiantProjet } from '../../../index.js';
import type { DemandeRecoursEntity } from '../demandeRecours.entity.js';
import { AutoritéCompétente, StatutRecours } from '../index.js';

type DemandeRecoursListItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  appelOffre: string;
  période: string;
  famille?: string;
  nomProjet: string;
  statut: StatutRecours.ValueType;
  demandéLe: DateTime.ValueType;
  miseÀJourLe: DateTime.ValueType;
  autoritéCompétente: AutoritéCompétente.ValueType;
};

export type ListerDemandeRecoursReadModel = {
  items: Array<DemandeRecoursListItemReadModel>;
  range: RangeOptions;
  total: number;
};

export type ListerDemandeRecoursQuery = Message<
  'Éliminé.Recours.Query.ListerDemandeRecours',
  {
    utilisateur: Email.RawType;
    statut?: Array<StatutRecours.RawType>;
    appelOffre?: Array<string>;
    nomProjet?: string;
    cycles?: Array<AppelOffre.Cycle>;
    range?: RangeOptions;
  },
  ListerDemandeRecoursReadModel
>;

export type ListerDemandeRecoursDependencies = {
  list: List;
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
};

export const registerListerDemandeRecoursQuery = ({
  list,
  getScopeProjetUtilisateur,
}: ListerDemandeRecoursDependencies) => {
  const handler: MessageHandler<ListerDemandeRecoursQuery> = async ({
    statut,
    appelOffre,
    nomProjet,
    utilisateur,
    cycles,
    range,
  }) => {
    const scope = await getScopeProjetUtilisateur(Email.convertirEnValueType(utilisateur));

    const recours = await list<DemandeRecoursEntity, Candidature.CandidatureEntity>(
      'demande-recours',
      {
        orderBy: { miseÀJourLe: 'descending' },
        range,
        where: {
          identifiantProjet: Where.matchAny(scope.identifiantProjets),
          statut: Where.matchAny(statut),
        },
        join: {
          entity: 'candidature',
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
      },
    );

    return {
      ...recours,
      items: recours.items.map((recours) => mapToReadModel(recours)),
    };
  };

  mediator.register('Éliminé.Recours.Query.ListerDemandeRecours', handler);
};

const mapToReadModel = (
  entity: DemandeRecoursEntity & Joined<Candidature.CandidatureEntity>,
): DemandeRecoursListItemReadModel => {
  const { appelOffre, période, famille } = IdentifiantProjet.convertirEnValueType(
    entity.identifiantProjet,
  );

  return {
    appelOffre,
    période,
    famille,
    nomProjet: entity.candidature?.nomProjet ?? 'N/A',
    statut: StatutRecours.convertirEnValueType(entity.statut),
    miseÀJourLe: DateTime.convertirEnValueType(entity.miseÀJourLe),
    identifiantProjet: IdentifiantProjet.convertirEnValueType(entity.identifiantProjet),
    demandéLe: DateTime.convertirEnValueType(entity.demande.demandéLe),
    autoritéCompétente: AutoritéCompétente.convertirEnValueType(entity.autoritéCompétente),
  };
};
