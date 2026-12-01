import { mediator } from 'mediateur';
import { match } from 'ts-pattern';

import { DateTime } from '@potentiel-domain/common';

import { TypeTâchePlanifiéeGarantiesFinancières } from '#lauréat/garanties-financières';
import type { TâchePlanifiéeExecutéeEvent } from '#lauréat/tâche-planifiée';
import { IdentifiantProjet } from '#projet';
import type { AjouterTâchePlanifiéeCommand } from '../../../tâche-planifiée/ajouter/ajouterTâchePlanifiée.command.js';
import type { ÉchoirGarantiesFinancièresCommand } from '../../actuelles/échoir/échoirGarantiesFinancières.command.js';

export const handleTâchePlanifiéeExecutée = async ({
  payload: { exécutéeLe, identifiantProjet, typeTâchePlanifiée },
}: TâchePlanifiéeExecutéeEvent) => {
  await match(typeTâchePlanifiée)
    .with(TypeTâchePlanifiéeGarantiesFinancières.échoir.type, () =>
      mediator.send<ÉchoirGarantiesFinancièresCommand>({
        type: 'Lauréat.GarantiesFinancières.Command.ÉchoirGarantiesFinancières',
        data: {
          identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
          échuLe: DateTime.convertirEnValueType(exécutéeLe),
        },
      }),
    )
    .with(TypeTâchePlanifiéeGarantiesFinancières.rappelEnAttente.type, () =>
      mediator.send<AjouterTâchePlanifiéeCommand>({
        type: 'System.TâchePlanifiée.Command.AjouterTâchePlanifiée',
        data: {
          identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
          typeTâchePlanifiée,
          àExécuterLe: DateTime.convertirEnValueType(exécutéeLe).ajouterNombreDeMois(1),
        },
      }),
    )
    .otherwise(() => Promise.resolve());
};
