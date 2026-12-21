import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import type { PlainType } from '@potentiel-domain/core';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { annulerSignalementPowerPurchaseAgreementAction } from './annulerSignalementPowerPurchaseAgreement.action';

export type AnnulerSignalementPowerPurchaseAgreementFormProps = {
  identifiantProjet: PlainType<IdentifiantProjet.ValueType>;
};

export const AnnulerSignalementPowerPurchaseAgreementForm: FC<
  AnnulerSignalementPowerPurchaseAgreementFormProps
> = ({ identifiantProjet }) => {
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
        action={annulerSignalementPowerPurchaseAgreementAction}
        label="Confirmer"
        buttonProps={{ priority: 'primary', className: 'block text-center' }}
        confirmation={{
          title: "Annuler le signalement d'un PPA pour ce projet",
          description: "Êtes-vous sûr de vouloir annuler le signalement d'un PPA pour ce projet ?",
        }}
        formValues={{ identifiantProjet: idProjet }}
      />
    </div>
  );
};
