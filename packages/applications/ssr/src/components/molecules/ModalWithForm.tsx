'use client';

import { fr } from '@codegouvfr/react-dsfr';
import { createModal } from '@codegouvfr/react-dsfr/Modal';
import { useIsModalOpen } from '@codegouvfr/react-dsfr/Modal/useIsModalOpen';
import { type FC, useState } from 'react';

import { Form, type FormProps } from '../atoms/form/Form';

export type ModalWithFormProps = {
  id: string;
  form: Omit<FormProps, 'actionButtons'> & {
    submitLabel?: string;
  };
  isOpen: boolean;
  onClose: () => void;
  title: string;
};

export const ModalWithForm: FC<ModalWithFormProps> = ({ id, form, isOpen, onClose, title }) => {
  // trick to reset the form when re-opening the modal
  const [modal] = useState(
    createModal({
      id: `form-modal-${id}`,
      isOpenedByDefault: isOpen,
    }),
  );

  const closeModal = () => {
    onClose?.();
    modal.close();
  };

  // close modal if inside "fermer" button is triggered
  useIsModalOpen(modal, {
    onConceal: closeModal,
  });

  if (isOpen) {
    modal.open();
  }

  return (
    <modal.Component title={title}>
      <Form
        action={form.action}
        heading={form.heading}
        omitMandatoryFieldsLegend={form.omitMandatoryFieldsLegend}
        pendingModal={form.pendingModal}
        onValidationError={form.onValidationError}
        key={`form-${id}`}
        actionButtons={{
          submitLabel: form.submitLabel ?? 'Confirmer',
          secondaryAction: {
            type: 'cancel',
            onClick: closeModal,
          },
          className: fr.cx('fr-btns-group--right'),
        }}
      >
        {form.children}
      </Form>
    </modal.Component>
  );
};
