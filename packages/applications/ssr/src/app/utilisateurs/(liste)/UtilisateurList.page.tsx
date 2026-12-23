import clsx from 'clsx';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';

import { Link } from '@/components/atoms/LinkNoPrefetch';
import {
  ListPageTemplate,
  type ListPageTemplateProps,
} from '@/components/templates/ListPage.template';
import { UtilisateurListItem, type UtilisateurListItemProps } from './UtilisateurListItem';

export type UtilisateurListPageProps = {
  list: {
    items: Array<UtilisateurListItemProps>;
    currentPage: number;
    totalItems: number;
    itemsPerPage: number;
  };
  filters: ListPageTemplateProps<typeof UtilisateurListItem>['filters'];
  emailsUtilisateursÀContacter?: ReadonlyArray<string>;
};

export const UtilisateurListPage: FC<UtilisateurListPageProps> = ({
  list: { items, currentPage, totalItems, itemsPerPage },
  filters,
  emailsUtilisateursÀContacter,
}) => (
  <ListPageTemplate
    heading="Utilisateurs"
    actions={
      <div className="mb-4 flex flex-col gap-1">
        <Link
          href={Routes.Utilisateur.inviter}
          className={clsx(
            'w-fit fr-link fr-link--icon-right',
            !emailsUtilisateursÀContacter && 'mb-6',
          )}
        >
          Inviter un utilisateur
        </Link>
        {emailsUtilisateursÀContacter && (
          <Link
            href={`mailto:${emailsUtilisateursÀContacter.join(',')}`}
            className="w-fit fr-link fr-link--icon-left fr-icon-mail-line"
          >
            Contacter {emailsUtilisateursÀContacter.length}{' '}
            {emailsUtilisateursÀContacter.length > 1 ? 'utilisateurs' : 'utilisateur'}
          </Link>
        )}
      </div>
    }
    items={items.map((utilisateur) => ({
      ...utilisateur,
      key: utilisateur.utilisateur.identifiantUtilisateur.email,
    }))}
    currentPage={currentPage}
    totalItems={totalItems}
    itemsPerPage={itemsPerPage}
    ItemComponent={UtilisateurListItem}
    filters={filters}
    search={{ label: 'Rechercher par email', params: 'identifiantUtilisateur' }}
  />
);
