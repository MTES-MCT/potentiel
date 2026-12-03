import type { DateTime, Email } from '@potentiel-domain/common';

import type { GarantiesFinancières } from '#lauréat/garanties-financières';

export type SoumettreDépôtOptions = {
  garantiesFinancières: GarantiesFinancières.ValueType;
  soumisLe: DateTime.ValueType;
  soumisPar: Email.ValueType;
};
