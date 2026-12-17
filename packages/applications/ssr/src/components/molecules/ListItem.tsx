import clsx from 'clsx';
import type React from 'react';

import type { DateTime } from '@potentiel-domain/common';

import { FormattedDate } from '../atoms/FormattedDate';

type ListItemProps = {
  heading: React.ReactNode;
  children: React.ReactNode;
  actions: React.ReactNode;
  className?: string;
} & (
  | { miseÀJourLe: DateTime.RawType; subtext?: never }
  | { miseÀJourLe?: never; subtext?: React.ReactNode }
);

export const ListItem: React.FC<ListItemProps> = ({
  heading,
  actions,
  children,
  miseÀJourLe,
  subtext,
  className,
}) => (
  <div className={clsx('flex flex-1 flex-col w-full relative', className)}>
    <div className="flex flex-col gap-4 w-full md:flex-row md:items-start md:justify-between">
      <div className="flex flex-1 min-w-0 gap-4 items-start break-words">{heading}</div>
      <div className="flex flex-col gap-2 shrink-0">{actions}</div>
    </div>
    <div className="flex flex-col justify-between gap-2 mt-4 md:flex-row md:gap-4 md:items-end">
      <div className="flex-1">{children}</div>
      {miseÀJourLe ? (
        <div className="shrink-0 lg:text-right italic text-xs">
          Dernière mise à jour le <FormattedDate date={miseÀJourLe} />
        </div>
      ) : (
        subtext
      )}
    </div>
  </div>
);
