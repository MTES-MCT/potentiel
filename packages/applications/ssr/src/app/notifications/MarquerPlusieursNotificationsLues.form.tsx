'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { IdentifiantProjet } from '@potentiel-domain/projet';

import { Form } from '@/components/atoms/form/Form';
import {
  type MarquerPlusieursNotificationsLuesFormKeys,
  marquerPlusieursNotificationsLuesAction,
} from './marquerPlusieursNotificationsLues.action';
import type { NotificationListItemProps } from './NotificationListItem';

export type MarquerPlusieursNotificationsLuesFormProps = {
  notifications: Array<Pick<NotificationListItemProps, 'domaine' | 'identifiantProjet' | 'date'>>;
};

export const MarquerPlusieursNotificationsLuesForm: FC<
  MarquerPlusieursNotificationsLuesFormProps
> = ({ notifications }) => (
  <Form action={marquerPlusieursNotificationsLuesAction} omitMandatoryFieldsLegend>
    {notifications.map(({ domaine, identifiantProjet, date }, index) => {
      const id = IdentifiantProjet.bind(identifiantProjet).formatter();

      return (
        <div key={`${domaine}-${id}-${date.date}`}>
          <input
            type="hidden"
            value={domaine}
            name={
              `notifications.${index}.domaine` satisfies MarquerPlusieursNotificationsLuesFormKeys
            }
          />
          <input
            type="hidden"
            value={id}
            name={
              `notifications.${index}.identifiantProjet` satisfies MarquerPlusieursNotificationsLuesFormKeys
            }
          />
          <input
            type="hidden"
            value={date.date}
            name={`notifications.${index}.date` satisfies MarquerPlusieursNotificationsLuesFormKeys}
          />
        </div>
      );
    })}
    <Button size="small" priority="tertiary no outline" type="submit">
      {notifications.length === 1
        ? 'Marquer 1 notification comme lue'
        : `Marquer ${notifications.length} notifications comme lues`}
    </Button>
  </Form>
);
