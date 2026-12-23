'use client';

import type { FC } from 'react';

import { IdentifiantProjet } from '@potentiel-domain/projet';

import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import type { MarquerNotificationLueFormItem } from './MarquerNotificationLue.form';
import { marquerPlusieursNotificationsLuesAction } from './marquerPlusieursNotificationsLues.action';

export type MarquerPlusieursNotificationsLuesFormProps = {
  notifications: Array<MarquerNotificationLueFormItem>;
};

export const MarquerPlusieursNotificationsLuesForm: FC<
  MarquerPlusieursNotificationsLuesFormProps
> = ({ notifications }) => {
  const label =
    notifications.length === 1
      ? 'Marquer 1 notification comme lue'
      : `Marquer ${notifications.length} notifications comme lues`;

  return (
    <ConfirmationAction
      confirmation={{
        title:
          notifications.length === 1
            ? 'Confirmez que vous marquez cette notification lue'
            : `Confirmez que vous marquez ces ${notifications.length} notifications comme lues`,
        description: '',
      }}
      label={label}
      action={marquerPlusieursNotificationsLuesAction}
      formValues={Object.fromEntries(
        notifications.flatMap(({ domaine, identifiantProjet, date }, index) => [
          [`notifications.${index}.domaine`, domaine],
          [
            `notifications.${index}.identifiantProjet`,
            IdentifiantProjet.bind(identifiantProjet).formatter(),
          ],
          [`notifications.${index}.date`, date.date],
        ]),
      )}
      buttonProps={{
        size: 'small',
        nativeButtonProps: {
          'aria-label': label,
        },
        priority: 'tertiary no outline',
      }}
    />
  );
};
