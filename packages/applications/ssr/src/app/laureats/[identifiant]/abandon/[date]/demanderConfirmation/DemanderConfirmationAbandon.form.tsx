'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import { useState } from 'react';

import { Routes } from '@potentiel-applications/routes';

import { DownloadDocument } from '@/components/atoms/form/document/DownloadDocument';
import { UploadNewOrModifyExistingDocument } from '@/components/atoms/form/document/UploadNewOrModifyExistingDocument';
import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import type { ValidationErrors } from '@/utils/formAction';
import {
  type DemanderConfirmationAbandonFormKeys,
  demanderConfirmationAbandonAction,
} from './demanderConfirmationAbandon.action';

type DemanderConfirmationAbandonFormProps = {
  identifiantProjet: string;
};

export const DemanderConfirmationAbandonForm = ({
  identifiantProjet,
}: DemanderConfirmationAbandonFormProps) => {
  const [validationErrors, setValidationErrors] = useState<
    ValidationErrors<DemanderConfirmationAbandonFormKeys>
  >({});
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        priority="secondary"
        onClick={() => setIsOpen(true)}
        className="block text-center shrink-0"
      >
        Demander la confirmation
      </Button>

      <ModalWithForm
        id="demander-confirmation-abandon"
        title="Demander la confirmation de l'abandon"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        form={{
          id: 'demande-confirmation-abandon-form',
          action: demanderConfirmationAbandonAction,
          onValidationError: (validationErrors) => setValidationErrors(validationErrors),
          children: (
            <>
              <input type={'hidden'} value={identifiantProjet} name="identifiantProjet" />

              <UploadNewOrModifyExistingDocument
                label="Réponse signée"
                state={validationErrors['reponseSignee'] ? 'error' : 'default'}
                stateRelatedMessage={validationErrors['reponseSignee']}
                name="reponseSignee"
                required
                className="mb-8"
                formats={['pdf']}
              />

              <DownloadDocument
                className="mb-4"
                url={Routes.Abandon.téléchargerModèleRéponse({
                  identifiantProjet,
                  status: 'confirmation-demandée',
                })}
                format="docx"
                label="Télécharger le modèle de réponse"
              />
            </>
          ),
        }}
      />
    </>
  );
};
