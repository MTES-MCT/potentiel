import type { DateTime } from '@potentiel-domain/common';

type FormatDateToTextProps = { date: DateTime.RawType; formatLong: boolean };

const OPTIONS_FORMAT_LONG: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
};

export const formatDateToText = ({ date, formatLong }: FormatDateToTextProps) =>
  Intl.DateTimeFormat('fr', formatLong ? OPTIONS_FORMAT_LONG : undefined).format(new Date(date));
