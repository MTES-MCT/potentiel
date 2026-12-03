import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime } from '@potentiel-domain/common';

import type { GarantiesFinancières } from '#lauréat/garanties-financières';
import type { GetProjetAggregateRoot, IdentifiantProjet } from '#projet';

export type ImporterGarantiesFinancièresCommand = Message<
  'Lauréat.GarantiesFinancières.Command.Importer',
  {
    identifiantProjet: IdentifiantProjet.ValueType;
    garantiesFinancières: GarantiesFinancières.ValueType;
    importéLe: DateTime.ValueType;
  }
>;

export const registerImporterGarantiesFinancièresCommand = (
  getProjetAggregateRoot: GetProjetAggregateRoot,
) => {
  const handler: MessageHandler<ImporterGarantiesFinancièresCommand> = async ({
    identifiantProjet,
    garantiesFinancières,
    importéLe,
  }) => {
    const projet = await getProjetAggregateRoot(identifiantProjet);

    await projet.lauréat.garantiesFinancières.importer({
      garantiesFinancières,
      importéLe,
    });
  };
  mediator.register('Lauréat.GarantiesFinancières.Command.Importer', handler);
};
