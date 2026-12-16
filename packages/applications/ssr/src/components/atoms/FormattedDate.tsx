import type { FC } from 'react';

import type { Iso8601DateTime } from '@potentiel-libraries/iso8601-datetime';

import { formatDateToText } from '@/app/_helpers';

export type FormattedDateProps = {
  date: Iso8601DateTime;
  className?: string;
};

export const FormattedDate: FC<FormattedDateProps> = ({ className = '', date }) => (
  <time dateTime={date}>
    <span className={className} aria-hidden="true">
      {formatDateToText(date)}
    </span>
    <span className="sr-only">
      {formatDateToText(date, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })}
    </span>
  </time>
);
