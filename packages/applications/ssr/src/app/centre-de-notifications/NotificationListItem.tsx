import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';
import { match } from 'ts-pattern';

import { Routes } from '@potentiel-applications/routes';
import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { PlainType } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import { FormattedDate } from '@/components/atoms/FormattedDate';
import { ListItem } from '@/components/molecules/ListItem';
import { ProjectListItemHeading } from '@/components/molecules/projet/liste/ProjectListItemHeading';

export type NotificationListItemProps = PlainType<
  Notification.ListerNotificationsReadModel['items'][number]
>;

export const NotificationListItem: FC<NotificationListItemProps> = ({
  identifiantProjet,
  date,
  domaine,
}) => (
  <ListItem
    heading={
      <ProjectListItemHeading
        prefix="Changement du représentant légal du projet"
        identifiantProjet={IdentifiantProjet.bind(identifiantProjet)}
        nomProjet={'coucou'}
      />
    }
    actions={
      <Button
        size="small"
        priority="primary"
        linkProps={{
          href: mapDomaineNotificationToLink(
            domaine,
            IdentifiantProjet.bind(identifiantProjet).formatter(),
            date.date,
          ),
          'aria-label': 'Lien vers le changement',
        }}
      >
        Consulter
      </Button>
    }
    subtext={
      <span className="text-sm">Changement en date du : {<FormattedDate date={date.date} />}</span>
    }
  >
    <Button
      size="small"
      iconId="ri-delete-bin-line"
      priority="tertiary no outline"
      linkProps={{
        href: mapDomaineNotificationToLink(
          domaine,
          IdentifiantProjet.bind(identifiantProjet).formatter(),
          date.date,
        ),
        'aria-label': 'Lien vers le changement',
      }}
    >
      Marquer comme lu
    </Button>
  </ListItem>
);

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
