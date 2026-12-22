'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { IdentifiantProjet } from '@potentiel-domain/projet';

import { Form } from '@/components/atoms/form/Form';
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
    <Form
      action={marquerPlusieursNotificationsLuesAction}
      omitMandatoryFieldsLegend
      confirmSubmit={{
        title:
          notifications.length === 1
            ? 'Confirmez que vous marquer cette notification lue'
            : `Confirmez que vous marquer ces ${notifications.length} notifications comme lues`,
      }}
    >
      <div className="flex flex-col gap-0">
        {notifications.map(({ domaine, identifiantProjet, date }, index) => {
          const id = IdentifiantProjet.bind(identifiantProjet).formatter();

          return (
            <div
              key={`${domaine}-${IdentifiantProjet.bind(identifiantProjet).formatter()}-${date.date}`}
            >
              <input type="hidden" value={domaine} name={`notifications.${index}.domaine`} />
              <input type="hidden" value={id} name={`notifications.${index}.identifiantProjet`} />
              <input type="hidden" value={date.date} name={`notifications.${index}.date`} />
            </div>
          );
        })}
        <Button
          size="small"
          priority="tertiary no outline"
          type="submit"
          nativeButtonProps={{
            'aria-label': label,
          }}
        >
          {label}
        </Button>
      </div>
    </Form>
  );
};
