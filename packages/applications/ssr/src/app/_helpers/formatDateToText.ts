import type { DateTime } from '@potentiel-domain/common';

export const formatDateToText = (date: DateTime.RawType, options?: Intl.DateTimeFormatOptions) =>
  Intl.DateTimeFormat('fr', options).format(new Date(date));
