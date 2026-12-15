'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import { useState } from 'react';

import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import { archivageRecoursAction } from './archivageRecours.action';

export const ArchivageRecours = ({
  identifiantProjet,
  demandéLe,
  archivée,
}: {
  identifiantProjet: string;
  demandéLe: string;
  archivée: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const action = archivée ? 'désarchiver' : 'archiver';
  const label = archivée ? 'Désarchiver' : 'Archiver';

  return (
    <>
      <Button
        priority="secondary"
        onClick={() => setIsOpen(true)}
        className="block text-center shrink-0"
      >
        {label}
      </Button>
      <ModalWithForm
        id={`${action}-recours`}
        title={`${label} la demande de recours`}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        form={{
          action: archivageRecoursAction,
          id: `${action}-recours-form`,
          omitMandatoryFieldsLegend: true,
          children: (
            <>
              <p className="mt-3">Voulez-vous vraiment {action} cette demande de recours ?</p>
              <input type="hidden" name="identifiantProjet" value={identifiantProjet} />
              <input type="hidden" name="demandéLe" value={demandéLe} />
              <input type="hidden" name="action" value={action} />
            </>
          ),
        }}
      />
    </>
  );
};
