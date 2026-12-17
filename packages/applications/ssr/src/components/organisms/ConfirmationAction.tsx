'use client';

import Button, { type ButtonProps } from '@codegouvfr/react-dsfr/Button';
import clsx from 'clsx';
import type React from 'react';
import { useId, useState } from 'react';

import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import type { formAction } from '@/utils/formAction';

export type ConfirmationActionProps = {
  formValues: Record<string, string>;
  action: ReturnType<typeof formAction>;
  label: string;
  confirmation: {
    title: string;
    description: React.ReactNode;
  };
  buttonProps?: ButtonProps.Common &
    (Omit<ButtonProps.WithIcon, 'children'> | Omit<ButtonProps.WithoutIcon, 'children'>) &
    ButtonProps.AsButton;
};

export const ConfirmationAction = ({
  action,
  formValues,
  label,
  confirmation,
  buttonProps,
}: ConfirmationActionProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();

  return (
    <>
      <Button
        {...buttonProps}
        onClick={() => setIsOpen(true)}
        className={clsx('align-center shrink-0', buttonProps?.className)}
      >
        {label}
      </Button>

      <ModalWithForm
        id={`${id}-confirmation-form`}
        title={confirmation.title}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        form={{
          id: `${id}-confirmation-modal`,
          action,
          omitMandatoryFieldsLegend: true,
          children: (
            <>
              {typeof confirmation.description === 'string' ? (
                <p className="mt-3">{confirmation.description}</p>
              ) : (
                confirmation.description
              )}
              {Object.entries(formValues).map(([key, value]) => (
                <input key={key} type={'hidden'} value={value} name={key} />
              ))}
            </>
          ),
        }}
      />
    </>
  );
};
