'use client';

import Badge from '@codegouvfr/react-dsfr/Badge';
import Button from '@codegouvfr/react-dsfr/Button';
import { useRouter } from 'next/navigation';
import type { FC } from 'react';

import type { PlainType } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import { FormattedDate } from '@/components/atoms/FormattedDate';
import { Form } from '@/components/atoms/form/Form';
import { ListItem } from '@/components/molecules/ListItem';
import { ProjectListItemHeading } from '@/components/molecules/projet/liste/ProjectListItemHeading';
import { StatutDemandeBadge } from '@/components/organisms/demande/StatutDemandeBadge';
import {
  getLabelFromNotificationEventType,
  getLinkFromNotificationEventType,
  getTitleFromNotificationEventType,
} from '../_helpers/getListItemDataFromNotificationEventType';
import { marquerNotificationLueAction } from './marquerNotificationLue.action';

export type NotificationListItemProps = PlainType<
  Notification.ListerNotificationsReadModel['items'][number]
>;

export const NotificationListItem: FC<NotificationListItemProps> = ({
  identifiantProjet,
  date,
  domaine,
  eventType,
  nomProjet,
  estLue,
}) => {
  const id = IdentifiantProjet.bind(identifiantProjet).formatter();
  const linkToDétail = getLinkFromNotificationEventType(eventType, id, date.date);
  const router = useRouter();

  return (
    <ListItem
      heading={
        <ProjectListItemHeading
          prefix={getTitleFromNotificationEventType(eventType)}
          identifiantProjet={IdentifiantProjet.bind(identifiantProjet)}
          nomProjet={nomProjet}
        />
      }
      actions={
        <div className="flex flex-row items-center gap-4 w-fit">
          {!estLue && (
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
                  'aria-label': `Marquer la notification du changement de ${getLabelFromNotificationEventType(eventType)} du projet ${nomProjet} comme lue`,
                }}
              >
                Marquer comme lue
              </Button>
            </Form>
          )}
          <Button
            size="small"
            priority="primary"
            onClick={() => router.push(linkToDétail)}
            nativeButtonProps={{
              'aria-label': `Consulter la notification du changement de ${getLabelFromNotificationEventType(eventType)} du projet ${nomProjet}`,
            }}
          >
            Consulter
          </Button>
        </div>
      }
      subtext={<span className="text-sm">En date du {<FormattedDate date={date.date} />}</span>}
      className={estLue ? 'opacity-75' : undefined}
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
