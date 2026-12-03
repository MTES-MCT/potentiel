import type { DateTime } from '@potentiel-domain/common';

import type { GarantiesFinancières } from '#lauréat/garanties-financières';

export type ImporterOptions = {
  garantiesFinancières: GarantiesFinancières.ValueType;
  importéLe: DateTime.ValueType;
};
