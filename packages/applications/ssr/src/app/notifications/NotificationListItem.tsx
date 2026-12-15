'use client';

import Badge from '@codegouvfr/react-dsfr/Badge';
import Button from '@codegouvfr/react-dsfr/Button';
import { useRouter } from 'next/navigation';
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
import { StatutDemandeBadge } from '@/components/organisms/demande/StatutDemandeBadge';
import {
  getDomaineAvecInformationEnregistréeLabel,
  getDomaineAvecInformationEnregistréeTitleLabel,
} from '../_helpers/getDomaineAvecInformationEnregistréeLabel';
import { marquerNotificationLueAction } from './marquerLue.action';

export type NotificationListItemProps = PlainType<
  Notification.ListerNotificationsReadModel['items'][number]
>;

export const NotificationListItem: FC<NotificationListItemProps> = ({
  identifiantProjet,
  date,
  domaine,
  nomProjet,
  estLue,
}) => {
  const id = IdentifiantProjet.bind(identifiantProjet).formatter();
  const linkToDétail = mapDomaineNotificationToLink(domaine, id, date.date);
  const router = useRouter();

  return (
    <ListItem
      heading={
        <ProjectListItemHeading
          prefix={getDomaineAvecInformationEnregistréeTitleLabel(domaine)}
          identifiantProjet={IdentifiantProjet.bind(identifiantProjet)}
          nomProjet={nomProjet}
        />
      }
      actions={
        estLue ? (
          <Button
            size="small"
            priority="primary"
            onClick={() => router.push(linkToDétail)}
            nativeButtonProps={{
              'aria-label': `Consulter la notification du changement de ${getDomaineAvecInformationEnregistréeLabel(domaine)} du projet ${nomProjet}`,
            }}
          >
            Consulter
          </Button>
        ) : (
          <div className="flex flex-row items-center gap-4 w-fit">
            <Form action={marquerNotificationLueAction} omitMandatoryFieldsLegend>
              <input type="hidden" value={domaine} name="domaine" />
              <input type="hidden" value={id} name="identifiantProjet" />
              <input type="hidden" value={date.date} name="date" />
              <input type="hidden" value={linkToDétail} name="redirectUrl" />
              <Button
                size="small"
                priority="primary"
                type="submit"
                nativeButtonProps={{
                  'aria-label': `Consulter la notification du changement de ${getDomaineAvecInformationEnregistréeLabel(domaine)} du projet ${nomProjet}`,
                }}
              >
                Consulter
              </Button>
            </Form>
            <Form action={marquerNotificationLueAction} omitMandatoryFieldsLegend>
              <input type="hidden" value={domaine} name="domaine" />
              <input type="hidden" value={id} name="identifiantProjet" />
              <input type="hidden" value={date.date} name="date" />
              <Button
                size="small"
                iconId="ri-eye-fill"
                priority="tertiary no outline"
                type="submit"
                nativeButtonProps={{
                  'aria-label': `Marquer la notification du changement de ${getDomaineAvecInformationEnregistréeLabel(domaine)} du projet ${nomProjet} comme lue`,
                }}
              >
                Marquer comme lue
              </Button>
            </Form>
          </div>
        )
      }
      subtext={<span className="text-sm">En date du {<FormattedDate date={date.date} />}</span>}
    >
      <div className="flex gap-2">
        <StatutDemandeBadge statut="information-enregistrée" small />
        {!estLue && (
          <Badge severity="new" small>
            Non Lue
          </Badge>
        )}
      </div>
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
    .with('dispositif-de-stockage', () =>
      Routes.Installation.changement.dispositifDeStockage.détails(identifiantProjet, date),
    )
    .with('fournisseur', () => Routes.Fournisseur.changement.détails(identifiantProjet, date))
    .with('installateur', () =>
      Routes.Installation.changement.installateur.détails(identifiantProjet, date),
    )
    .with('nature-de-l-exploitation', () =>
      Routes.NatureDeLExploitation.changement.détails(identifiantProjet, date),
    )
    .with('lauréat', () => Routes.Lauréat.changement.nomProjet.détails(identifiantProjet, date))
    .with('producteur', () => Routes.Producteur.changement.détails(identifiantProjet, date))
    .with('puissance', () => Routes.Puissance.changement.détails(identifiantProjet, date))
    .with('représentant-légal', () =>
      Routes.ReprésentantLégal.changement.détails(identifiantProjet, date),
    )
    .otherwise(() => Routes.Notification.lister);
};
