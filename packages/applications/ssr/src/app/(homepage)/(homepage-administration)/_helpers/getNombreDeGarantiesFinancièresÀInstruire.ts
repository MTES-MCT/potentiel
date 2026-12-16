import { mediator } from 'mediateur';
import { cache } from 'react';

import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import type { UserFiltersType } from '@potentiel-domain/utilisateur';

import { getAppelOffresParCycle } from '@/app/_helpers/getAppelOffresParCycle';

export const getNombreDeGarantiesFinancièresÀInstruire = cache(
  async (utilisateur: string, userFilters?: UserFiltersType) => {
    const appelOffresRegroupés = await getAppelOffresParCycle();
    const appelOffresFiltrésParCycle = userFilters?.cycle
      ? userFilters.cycle.flatMap((c) => appelOffresRegroupés[c].map((ao) => ao.id))
      : appelOffresRegroupés.total.map((ao) => ao.id);

    return mediator.send<Lauréat.GarantiesFinancières.ConsulterNombreDeGarantiesFinancièresÀInstruireQuery>(
      {
        type: 'Lauréat.GarantiesFinancières.Query.ConsulterNombreDeGarantiesFinancièresÀInstruire',
        data: {
          utilisateur,
          date: DateTime.now().retirerNombreDeMois(1).formatter(),
          appelOffres: appelOffresFiltrésParCycle,
          userFilters,
        },
      },
    );
  },
);
