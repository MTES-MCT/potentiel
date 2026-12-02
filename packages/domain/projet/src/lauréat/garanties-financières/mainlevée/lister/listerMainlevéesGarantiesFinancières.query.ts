import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import {
  type Joined,
  type LeftJoin,
  type List,
  type RangeOptions,
  Where,
} from '@potentiel-domain/entity';

import type { CandidatureEntity } from '../../../../candidature/index.js';
import {
  type DocumentProjet,
  type GetScopeProjetUtilisateur,
  IdentifiantProjet,
} from '../../../../index.js';
import type { LauréatEntity } from '../../../index.js';
import type { PowerPurchaseAgreementEntity } from '../../../power-purchase-agreement/powerPurchaseAgreement.entity.js';
import {
  DocumentMainlevée,
  type MainlevéeGarantiesFinancièresEntity,
  MotifMainlevéeGarantiesFinancières,
  StatutMainlevéeGarantiesFinancières,
} from '../../index.js';

export type ListerMainlevéeItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  statut: StatutMainlevéeGarantiesFinancières.ValueType;
  estPartiEnPPA?: true;
  motif: MotifMainlevéeGarantiesFinancières.ValueType;
  appelOffre: string;
  nomProjet: string;
  demande?: { demandéeLe: DateTime.ValueType; demandéePar: Email.ValueType };
  instruction?: {
    démarréeLe: DateTime.ValueType;
    démarréePar: Email.ValueType;
  };
  accord?: {
    accordéeLe: DateTime.ValueType;
    accordéePar: Email.ValueType;
    courrierAccord: DocumentProjet.ValueType;
  };
  rejet?: {
    rejetéLe: DateTime.ValueType;
    rejetéPar: Email.ValueType;
    courrierRejet: DocumentProjet.ValueType;
  };
  dernièreMiseÀJour: {
    date: DateTime.ValueType;
    par: Email.ValueType;
  };
};

export type ListerMainlevéesReadModel = Readonly<{
  items: ReadonlyArray<ListerMainlevéeItemReadModel>;
  range: RangeOptions;
  total: number;
}>;

export type ListerMainlevéesQuery = Message<
  'Lauréat.GarantiesFinancières.Query.ListerMainlevées',
  {
    identifiantProjet?: IdentifiantProjet.RawType;
    range?: RangeOptions;
    appelOffre?: Array<string>;
    motif?: MotifMainlevéeGarantiesFinancières.RawType;
    statut?: Array<StatutMainlevéeGarantiesFinancières.RawType>;
    technologie?: Array<AppelOffre.Technologie>;
    identifiantUtilisateur: string;
  },
  ListerMainlevéesReadModel
>;

export type ListerMainlevéesQueryDependencies = {
  list: List;
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
};

type JoinedEntities = [LauréatEntity, CandidatureEntity, LeftJoin<PowerPurchaseAgreementEntity>];

export const registerListerMainlevéesQuery = ({
  list,
  getScopeProjetUtilisateur,
}: ListerMainlevéesQueryDependencies) => {
  const handler: MessageHandler<ListerMainlevéesQuery> = async ({
    range,
    appelOffre,
    motif,
    statut,
    technologie,
    identifiantUtilisateur,
    identifiantProjet,
  }) => {
    const scope = await getScopeProjetUtilisateur(
      Email.convertirEnValueType(identifiantUtilisateur),
      {
        identifiantProjets: identifiantProjet && [identifiantProjet],
      },
    );

    const {
      items,
      range: { endPosition, startPosition },
      total,
    } = await list<MainlevéeGarantiesFinancièresEntity, JoinedEntities>(
      'mainlevee-garanties-financieres',
      {
        range,
        where: {
          identifiantProjet: Where.matchAny(scope.identifiantProjets),
          motif: Where.equal(motif),
          statut: Where.matchAny(statut),
        },
        join: [
          {
            entity: 'lauréat',
            on: 'identifiantProjet',
            where: {
              appelOffre: appelOffre?.length ? Where.matchAny(appelOffre) : undefined,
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
          {
            entity: 'power-purchase-agreement',
            on: 'identifiantProjet',
            type: 'left',
          },
        ],
        orderBy: {
          dernièreMiseÀJour: {
            date: 'descending',
          },
        },
      },
    );

    return {
      items: items.map(listerMainlevéeGarantiesFinancièresMapToReadModel),
      range: {
        endPosition,
        startPosition,
      },
      total,
    };
  };
  mediator.register('Lauréat.GarantiesFinancières.Query.ListerMainlevées', handler);
};

const listerMainlevéeGarantiesFinancièresMapToReadModel = (
  mainlevée: MainlevéeGarantiesFinancièresEntity & Joined<JoinedEntities>,
): ListerMainlevéeItemReadModel => ({
  identifiantProjet: IdentifiantProjet.convertirEnValueType(mainlevée.identifiantProjet),
  appelOffre: mainlevée.lauréat.appelOffre,
  nomProjet: mainlevée.lauréat.nomProjet,
  estPartiEnPPA: mainlevée['power-purchase-agreement'] ? true : undefined,
  statut: StatutMainlevéeGarantiesFinancières.convertirEnValueType(mainlevée.statut),
  motif: MotifMainlevéeGarantiesFinancières.convertirEnValueType(mainlevée.motif),
  demande: mainlevée.demande
    ? {
        demandéeLe: DateTime.convertirEnValueType(mainlevée.demande.demandéeLe),
        demandéePar: Email.convertirEnValueType(mainlevée.demande.demandéePar),
      }
    : undefined,
  instruction: mainlevée.instruction
    ? {
        démarréeLe: DateTime.convertirEnValueType(mainlevée.instruction.démarréeLe),
        démarréePar: Email.convertirEnValueType(mainlevée.instruction.démarréePar),
      }
    : undefined,
  accord: mainlevée.accord
    ? {
        accordéeLe: DateTime.convertirEnValueType(mainlevée.accord.accordéeLe),
        accordéePar: Email.convertirEnValueType(mainlevée.accord.accordéePar),
        courrierAccord: mainlevée.demande
          ? DocumentMainlevée.demandeAccordée({
              identifiantProjet: mainlevée.identifiantProjet,
              accordéLe: mainlevée.accord.accordéeLe,
              réponseSignée: mainlevée.accord.courrierAccord,
            })
          : DocumentMainlevée.accordée({
              identifiantProjet: mainlevée.identifiantProjet,
              accordéLe: mainlevée.accord.accordéeLe,
              courrierAccord: mainlevée.accord.courrierAccord,
            }),
      }
    : undefined,
  rejet: mainlevée.rejet
    ? {
        rejetéLe: DateTime.convertirEnValueType(mainlevée.rejet.rejetéLe),
        rejetéPar: Email.convertirEnValueType(mainlevée.rejet.rejetéPar),
        courrierRejet: DocumentMainlevée.demandeRejetée({
          identifiantProjet: mainlevée.identifiantProjet,
          rejetéLe: mainlevée.rejet.rejetéLe,
          réponseSignée: mainlevée.rejet.courrierRejet,
        }),
      }
    : undefined,
  dernièreMiseÀJour: {
    date: DateTime.convertirEnValueType(mainlevée.dernièreMiseÀJour.date),
    par: Email.convertirEnValueType(mainlevée.dernièreMiseÀJour.par),
  },
});
