import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';
import { match } from 'ts-pattern';

import { Routes } from '@potentiel-applications/routes';
import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import { ListItem } from '@/components/molecules/ListItem';
import { ProjectListItemHeading } from '@/components/molecules/projet/liste/ProjectListItemHeading';

export type NotificationListItemProps = PlainType<
  Notification.ListerNotificationsReadModel['items'][number]
>;

export const NotificationListItem: FC<NotificationListItemProps> = ({
  identifiantProjet,
  date,
  domaine,
}) => {
  return (
    <ListItem
      miseÀJourLe={DateTime.bind(date).formatter()}
      heading={
        <ProjectListItemHeading
          prefix="Changement du représentant légal du projet [TEST] Projet 68"
          identifiantProjet={IdentifiantProjet.bind(identifiantProjet)}
          nomProjet={'coucou'}
        />
      }
      actions={
        <Button
          linkProps={{
            href: mapDomaineNotificationToLink(
              domaine,
              IdentifiantProjet.bind(identifiantProjet).formatter(),
              date.date,
            ),
            'aria-label': 'Lien vers le changement',
          }}
        >
          Détails
        </Button>
      }
    >
      <div className="text-lg font-bold">{domaine}</div>
    </ListItem>
  );
};

const mapDomaineNotificationToLink = (
  domaine: AppelOffre.DomainesAvecInformationEnregistrée,
  identifiantProjet: string,
  date: string,
): string => {
  return match(domaine)
    .with('représentantLégal', () =>
      Routes.ReprésentantLégal.changement.détails(identifiantProjet, date),
    )
    .otherwise(() => '#');
};
