import type { RegisteredLinkProps } from '@codegouvfr/react-dsfr/link';
import Link from 'next/link';
import type React from 'react';

import type { Iso8601DateTime } from '@potentiel-libraries/iso8601-datetime';

import { FormattedDate } from '../atoms/FormattedDate';

type ListItemProps = {
  heading: React.ReactNode;
  children: React.ReactNode;
  actions: React.ReactNode;
} & (
  | { miseÀJourLe: Iso8601DateTime; subtext?: never }
  | { miseÀJourLe?: never; subtext?: React.ReactNode }
);

export const ListItem: React.FC<ListItemProps> = ({
  heading,
  actions,
  children,
  miseÀJourLe,
  subtext,
}) => (
  <div className="flex flex-1 flex-col w-full relative">
    <div className="flex gap-4 items-start justify-between">{heading}</div>

    <div className="flex flex-col justify-between gap-2 mt-4 md:flex-row md:gap-4 md:items-end">
      <div className="flex-1">{children}</div>
      {miseÀJourLe ? (
        <div className="shrink-0 lg:text-right italic text-xs">
          Dernière mise à jour le <FormattedDate date={miseÀJourLe} />
        </div>
      ) : (
        subtext
      )}
      <div className="flex flex-col gap-2 mt-6 md:mt-0 md:ml-auto lg:absolute lg:top-0 lg:right-0">
        {actions}
      </div>
    </div>
  </div>
);

type LinkListItemProps = ListItemProps & {
  link: { linkProps: RegisteredLinkProps };
};
//
export const LinkListItem: React.FC<LinkListItemProps> = ({ link, ...listItemProps }) => (
  <div className="relative w-full hover:bg-dsfr-background-default-grey-hover p-4">
    <Link
      {...link.linkProps}
      className="absolute inset-0 z-10"
      // la propriété du DSFR qui surligne les liens
      style={{ '--underline-img': 'none' } as React.CSSProperties}
    >
      <span className="sr-only">{/* libeller le lien */}</span>
    </Link>
    <ListItem {...listItemProps} />
  </div>
);
