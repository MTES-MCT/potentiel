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
import { type GetScopeProjetUtilisateur, IdentifiantProjet } from '../../../../index.js';
import { StatutLauréat } from '../../../index.js';
import type { LauréatEntity } from '../../../lauréat.entity.js';
import type { PowerPurchaseAgreementEntity } from '../../../power-purchase-agreement/powerPurchaseAgreement.entity.js';
import {
  type GarantiesFinancièresEntity,
  MotifDemandeGarantiesFinancières,
  StatutGarantiesFinancières,
} from '../../index.js';

export type GarantiesFinancièresEnAttenteListItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  nomProjet: string;
  motif: MotifDemandeGarantiesFinancières.ValueType;
  dateLimiteSoumission: DateTime.ValueType;
  dernièreMiseÀJour: {
    date: DateTime.ValueType;
  };
  statut: StatutLauréat.ValueType;
  estPartiEnPPA?: true;
};

export type ListerGarantiesFinancièresEnAttenteReadModel = {
  items: ReadonlyArray<GarantiesFinancièresEnAttenteListItemReadModel>;
  range: RangeOptions;
  total: number;
};

export type ListerGarantiesFinancièresEnAttenteQuery = Message<
  'Lauréat.GarantiesFinancières.Query.ListerGarantiesFinancièresEnAttente',
  {
    appelOffre?: Array<string>;
    technologie?: Array<AppelOffre.Technologie>;
    motif?: MotifDemandeGarantiesFinancières.RawType;
    statut?: StatutLauréat.RawType;
    identifiantUtilisateur: string;
    range?: RangeOptions;
  },
  ListerGarantiesFinancièresEnAttenteReadModel
>;

export type ListerGarantiesFinancièresEnAttenteDependencies = {
  list: List;
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
};

type JoinedEntities = [LauréatEntity, CandidatureEntity, LeftJoin<PowerPurchaseAgreementEntity>];

export const registerListerGarantiesFinancièresEnAttenteQuery = ({
  list,
  getScopeProjetUtilisateur,
}: ListerGarantiesFinancièresEnAttenteDependencies) => {
  const handler: MessageHandler<ListerGarantiesFinancièresEnAttenteQuery> = async ({
    appelOffre,
    technologie,
    motif,
    identifiantUtilisateur,
    range,
    statut,
  }) => {
    const scope = await getScopeProjetUtilisateur(
      Email.convertirEnValueType(identifiantUtilisateur),
    );

    const {
      items,
      range: { endPosition, startPosition },
      total,
    } = await list<GarantiesFinancièresEntity, JoinedEntities>('garanties-financieres', {
      orderBy: { dernièreMiseÀJour: { date: 'descending' } },
      range,
      where: {
        identifiantProjet: Where.matchAny(scope.identifiantProjets),

        statut: Where.matchAny([
          StatutGarantiesFinancières.nonDéposé.statut,
          StatutGarantiesFinancières.échu.statut,
        ]),
        enAttente: {
          motif: Where.equal(motif) ?? Where.notEqualNull(),
        },
        dépôt: { soumisLe: Where.equalNull() },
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
            statut: Where.equal(statut),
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
    });

    return {
      items: items.map((item) => mapToReadModel(item as Parameters<MapToReadModelProps>[number])),
      range: { endPosition, startPosition },
      total,
    };
  };

  mediator.register(
    'Lauréat.GarantiesFinancières.Query.ListerGarantiesFinancièresEnAttente',
    handler,
  );
};

type MapToReadModelProps = (
  args: GarantiesFinancièresEntity &
    Joined<JoinedEntities> & {
      enAttente: NonNullable<GarantiesFinancièresEntity['enAttente']>;
    },
) => GarantiesFinancièresEnAttenteListItemReadModel;

const mapToReadModel: MapToReadModelProps = ({
  lauréat: { nomProjet, statut },
  identifiantProjet,
  enAttente,
  dernièreMiseÀJour: { date },
  'power-purchase-agreement': powerPurchaseAgreement,
}) => ({
  identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
  nomProjet,
  motif: MotifDemandeGarantiesFinancières.convertirEnValueType(enAttente.motif),
  dateLimiteSoumission: DateTime.convertirEnValueType(enAttente.dateLimiteSoumission),
  statut: StatutLauréat.convertirEnValueType(statut),
  dernièreMiseÀJour: {
    date: DateTime.convertirEnValueType(date),
  },
  estPartiEnPPA: powerPurchaseAgreement ? true : undefined,
});
