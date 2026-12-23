'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { IdentifiantProjet } from '@potentiel-domain/projet';

import { Form } from '@/components/atoms/form/Form';
import { marquerNotificationLueAction } from './marquerNotificationLue.action';
import type { NotificationListItemProps } from './NotificationListItem';

export type MarquerNotificationLueFormItem = Pick<
  NotificationListItemProps,
  'domaine' | 'identifiantProjet' | 'date'
>;

export type MarquerNotificationLueFormProps = MarquerNotificationLueFormItem & {
  ariaLabel: string;
};

export const MarquerNotificationLueForm: FC<MarquerNotificationLueFormProps> = ({
  domaine,
  identifiantProjet,
  date,
  ariaLabel,
}) => (
  <Form action={marquerNotificationLueAction} omitMandatoryFieldsLegend>
    <input type="hidden" value={domaine} name="domaine" />
    <input
      type="hidden"
      value={IdentifiantProjet.bind(identifiantProjet).formatter()}
      name="identifiantProjet"
    />
    <input type="hidden" value={date.date} name="date" />
    <Button
      size="small"
      iconId="ri-eye-fill"
      priority="tertiary no outline"
      type="submit"
      nativeButtonProps={{
        'aria-label': ariaLabel,
      }}
    >
      Marquer comme lue
    </Button>
  </Form>
);
