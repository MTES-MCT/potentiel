'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import { useId, useState } from 'react';

import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import type { FormProps } from '../atoms/form/Form';

type Props = {
  identifiantProjet: string;
  demandéLe: string;
  buttonLabel: string;
  confirmationText: string;
  title: string;
  action: FormProps['action'];
  formValues: Record<string, string>;
};

export const ButtonWithConfirmation = ({
  buttonLabel,
  confirmationText,
  title,
  action,
  formValues,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();

  return (
    <>
      <Button
        priority="secondary"
        onClick={() => setIsOpen(true)}
        className="block text-center shrink-0"
      >
        {buttonLabel}
      </Button>
      <ModalWithForm
        id={id}
        title={title}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        form={{
          action,
          id: `${id}-form`,
          omitMandatoryFieldsLegend: true,
          children: (
            <>
              <p className="mt-3">{confirmationText}</p>
              {Object.entries(formValues).map(([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ))}
            </>
          ),
        }}
      />
    </>
  );
};
