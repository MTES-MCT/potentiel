import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import type { PlainType } from '@potentiel-domain/core';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { signalerPowerPurchaseAgreementAction } from './signalerPowerPurchaseAgreement.action';

export type SignalerPowerPurchaseAgreementFormProps = {
  identifiantProjet: PlainType<IdentifiantProjet.ValueType>;
};

export const SignalerPowerPurchaseAgreementForm: FC<SignalerPowerPurchaseAgreementFormProps> = ({
  identifiantProjet,
}) => {
  const idProjet = IdentifiantProjet.bind(identifiantProjet).formatter();
  return (
    <div className="mt-4 flex flex-row gap-4">
      <Button
        linkProps={{ href: Routes.Lauréat.détails.tableauDeBord(idProjet) }}
        priority="secondary"
        iconId="fr-icon-arrow-left-line"
      >
        Retour
      </Button>
      <ConfirmationAction
        action={signalerPowerPurchaseAgreementAction}
        label="Signaler le PPA"
        buttonProps={{ priority: 'primary', className: 'block text-center' }}
        confirmation={{
          title: 'Signaler que le projet est parti en PPA',
          description: 'Êtes-vous sûr de vouloir signaler que ce projet est parti en PPA ?',
        }}
        formValues={{ identifiantProjet: idProjet }}
      />
    </div>
  );
};
