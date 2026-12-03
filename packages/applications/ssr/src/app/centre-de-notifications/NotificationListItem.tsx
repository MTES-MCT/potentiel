import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';
import { match } from 'ts-pattern';

import { Routes } from '@potentiel-applications/routes';
import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { PlainType } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import { FormattedDate } from '@/components/atoms/FormattedDate';
import { TertiaryLink } from '@/components/atoms/form/TertiaryLink';
import { LinkListItem } from '@/components/molecules/ListItem';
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
    <LinkListItem
      link={{
        linkProps: {
          href: mapDomaineNotificationToLink(
            domaine,
            IdentifiantProjet.bind(identifiantProjet).formatter(),
            date.date,
          ),
          'aria-label': 'Lien vers le changement',
        },
      }}
      subtext={<span>Date du changement : {<FormattedDate date={date.date} />}</span>}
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
          // biome-ignore lint/correctness/noChildrenProp: meilleur affichage du bouton avec cette astuce
          children={undefined}
        />
      }
    >
      <TertiaryLink
        href={mapDomaineNotificationToLink(
          domaine,
          IdentifiantProjet.bind(identifiantProjet).formatter(),
          date.date,
        )}
      >
        Consulter le changement
      </TertiaryLink>
    </LinkListItem>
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
