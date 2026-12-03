import { type Message, type MessageHandler, mediator } from 'mediateur';

import type {
  HistoryRecord,
  ListHistory,
  ListHistoryResult,
  RangeOptions,
} from '@potentiel-domain/entity';

import type { LauréatEvent } from '#lauréat';
import type { HistoriqueAbandonProjetListItemReadModel } from '#lauréat/abandon';
import type { AchèvementEvent } from '#lauréat/achèvement';
import type { HistoriqueActionnaireProjetListItemReadModel } from '#lauréat/actionnaire';
import type { HistoriqueDélaiProjetListItemReadModel } from '#lauréat/délai';
import type { HistoriqueFournisseurProjetListItemReadModel } from '#lauréat/fournisseur';
import type { GarantiesFinancièresEvent } from '#lauréat/garanties-financières';
import type { HistoriqueInstallationProjetListItemReadModel } from '#lauréat/installation';
import type { HistoriqueNatureDeLExploitationProjetListItemReadModel } from '#lauréat/nature-de-l-exploitation';
import type { HistoriquePowerPurchaseAgreementProjetListItemReadModel } from '#lauréat/power-purchase-agreement';
import type { HistoriqueProducteurProjetListItemReadModel } from '#lauréat/producteur';
import type { HistoriquePuissanceProjetListItemReadModel } from '#lauréat/puissance';
import type { HistoriqueRaccordementProjetListItemReadModel } from '#lauréat/raccordement';
import type { HistoriqueReprésentantLégalProjetListItemReadModel } from '#lauréat/représentantLégal';
import type { ÉliminéEvent } from '#éliminé';
import type { HistoriqueRecoursProjetListItemReadModel } from '#éliminé/recours';

export type HistoriqueLauréatProjetListItemReadModel = HistoryRecord<'lauréat', LauréatEvent>;
export type HistoriqueÉliminéProjetListItemReadModel = HistoryRecord<'éliminé', ÉliminéEvent>;

export type HistoriqueGarantiesFinancièresProjetListItemReadModel = HistoryRecord<
  'garanties-financieres',
  GarantiesFinancièresEvent
>;

export type HistoriqueAchèvementProjetListItemReadModel = HistoryRecord<
  'achevement',
  AchèvementEvent
>;

export type HistoriqueListItemReadModels =
  | HistoriqueAbandonProjetListItemReadModel
  | HistoriqueLauréatProjetListItemReadModel
  | HistoriqueÉliminéProjetListItemReadModel
  | HistoriqueActionnaireProjetListItemReadModel
  | HistoriqueRecoursProjetListItemReadModel
  | HistoriqueReprésentantLégalProjetListItemReadModel
  | HistoriqueGarantiesFinancièresProjetListItemReadModel
  | HistoriquePuissanceProjetListItemReadModel
  | HistoriqueProducteurProjetListItemReadModel
  | HistoriqueAchèvementProjetListItemReadModel
  | HistoriqueRaccordementProjetListItemReadModel
  | HistoriqueDélaiProjetListItemReadModel
  | HistoriqueFournisseurProjetListItemReadModel
  | HistoriqueInstallationProjetListItemReadModel
  | HistoriqueNatureDeLExploitationProjetListItemReadModel
  | HistoriquePowerPurchaseAgreementProjetListItemReadModel;

export type ListerHistoriqueProjetReadModel = ListHistoryResult<HistoriqueListItemReadModels>;

export type ListerHistoriqueProjetQuery = Message<
  'Lauréat.Query.ListerHistoriqueProjet',
  {
    identifiantProjet: string;
    category?: HistoriqueListItemReadModels['category'];
    range?: RangeOptions;
  },
  ListerHistoriqueProjetReadModel
>;

export type ListerHistoriqueProjetDependencies = {
  listHistory: ListHistory<HistoriqueListItemReadModels>;
};

export const registerListerHistoriqueProjetQuery = ({
  listHistory,
}: ListerHistoriqueProjetDependencies) => {
  const handler: MessageHandler<ListerHistoriqueProjetQuery> = async ({
    identifiantProjet,
    category,
    range,
  }) =>
    listHistory({
      id: identifiantProjet,
      category,
      range,
    });

  mediator.register('Lauréat.Query.ListerHistoriqueProjet', handler);
};
