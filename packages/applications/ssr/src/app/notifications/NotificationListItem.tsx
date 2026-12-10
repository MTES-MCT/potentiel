import Button from '@codegouvfr/react-dsfr/Button';
import Tag from '@codegouvfr/react-dsfr/Tag';
import type { FC } from 'react';
import { match } from 'ts-pattern';

import { Routes } from '@potentiel-applications/routes';
import type { PlainType } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import { FormattedDate } from '@/components/atoms/FormattedDate';
import { Form } from '@/components/atoms/form/Form';
import { ListItem } from '@/components/molecules/ListItem';
import { ProjectListItemHeading } from '@/components/molecules/projet/liste/ProjectListItemHeading';
import { getDomaineAvecInformationEnregistréeLabel } from '../_helpers/getDomaineAvecInformationEnregistréeLabel';
import { supprimerNotificationAction } from './supprimerNotification.action';

export type NotificationListItemProps = PlainType<
  Notification.ListerNotificationsReadModel['items'][number]
>;

export const NotificationListItem: FC<NotificationListItemProps> = ({
  identifiantProjet,
  date,
  domaine,
  nomProjet,
}) => {
  const id = IdentifiantProjet.bind(identifiantProjet).formatter();

  return (
    <ListItem
      heading={
        <ProjectListItemHeading
          prefix="Changement concernant le projet"
          identifiantProjet={IdentifiantProjet.bind(identifiantProjet)}
          nomProjet={nomProjet}
        />
      }
      actions={
        <div className="flex flex-row items-center gap-4 w-fit">
          <Button
            size="small"
            priority="primary"
            linkProps={{
              href: mapDomaineNotificationToLink(domaine, id, date.date),
              'aria-label': `Voir le changement de ${getDomaineAvecInformationEnregistréeLabel(domaine)} du projet ${nomProjet}`,
            }}
          >
            Consulter
          </Button>
          <Form action={supprimerNotificationAction} omitMandatoryFieldsLegend>
            <input type="hidden" value={domaine} name="domaine" />
            <input type="hidden" value={id} name="identifiantProjet" />
            <input type="hidden" value={date.date} name="date" />
            <Button
              size="small"
              iconId="ri-delete-bin-line"
              priority="tertiary no outline"
              nativeButtonProps={{
                type: 'submit',
                'aria-label': `Supprimer la notification du changement de ${getDomaineAvecInformationEnregistréeLabel(domaine)} du projet ${nomProjet}`,
              }}
            >
              Supprimer
            </Button>
          </Form>
        </div>
      }
      subtext={
        <span className="text-sm">
          Changement en date du : {<FormattedDate date={date.date} />}
        </span>
      }
    >
      <Tag>Catégorie : {getDomaineAvecInformationEnregistréeLabel(domaine)}</Tag>
    </ListItem>
  );
};

const mapDomaineNotificationToLink = (
  domaine: string,
  identifiantProjet: string,
  date: string,
): string => {
  return match(domaine)
    .with('actionnaire', () => Routes.Actionnaire.changement.détails(identifiantProjet, date))
    .with('dispositifDeStockage', () =>
      Routes.Installation.changement.dispositifDeStockage.détails(identifiantProjet, date),
    )
    .with('fournisseur', () => Routes.Fournisseur.changement.détails(identifiantProjet, date))
    .with('installateur', () =>
      Routes.Installation.changement.installateur.détails(identifiantProjet, date),
    )
    .with('natureDeLExploitation', () =>
      Routes.NatureDeLExploitation.changement.détails(identifiantProjet, date),
    )
    .with('nomProjet', () => Routes.Lauréat.changement.nomProjet.détails(identifiantProjet, date))
    .with('producteur', () => Routes.Producteur.changement.détails(identifiantProjet, date))
    .with('puissance', () => Routes.Puissance.changement.détails(identifiantProjet, date))
    .with('représentantLégal', () =>
      Routes.ReprésentantLégal.changement.détails(identifiantProjet, date),
    )
    .otherwise(() => '#');
};
