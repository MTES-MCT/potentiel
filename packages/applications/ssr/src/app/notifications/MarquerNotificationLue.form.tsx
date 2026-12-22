'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Form } from '@/components/atoms/form/Form';
import { getLabelFromNotificationEventType } from '../_helpers/getListItemDataFromNotificationEventType';
import { marquerNotificationLueAction } from './marquerNotificationLue.action';
import type { NotificationListItemProps } from './NotificationListItem';

export type MarquerNotificationLueFormProps = Pick<
  NotificationListItemProps,
  'domaine' | 'eventType' | 'nomProjet' | 'date'
> & {
  identifiantProjet: string;
};

export const MarquerNotificationLueForm: FC<MarquerNotificationLueFormProps> = ({
  domaine,
  identifiantProjet,
  date,
  eventType,
  nomProjet,
}) => (
  <Form action={marquerNotificationLueAction} omitMandatoryFieldsLegend>
    <input type="hidden" value={domaine} name="domaine" />
    <input type="hidden" value={identifiantProjet} name="identifiantProjet" />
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
);
