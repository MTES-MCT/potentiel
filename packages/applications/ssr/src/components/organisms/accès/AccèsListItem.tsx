'use client';
import type { FC } from 'react';

import type { Email } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { CopyButton } from '@/components/molecules/CopyButton';
import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { retirerAccèsProjetAction } from './retirerAccèsProjet.action';

export type PorteurListItemProps = {
  identifiantProjet: IdentifiantProjet.RawType;
  identifiantUtilisateur: Email.RawType;
  peutRetirerAccès: boolean;
  statutProjet: 'classé' | 'éliminé';
};

export const PorteurListItem: FC<PorteurListItemProps> = ({
  identifiantProjet,
  identifiantUtilisateur,
  peutRetirerAccès,
  statutProjet,
}) => {
  return (
    <div className="flex flex-row flex-nowrap items-center border-b-2 border-dsfr-border-default-grey-default pt-1 pb-2 last:border-none">
      <div className="min-w-0 flex-1 font-semibold">
        <CopyButton
          textToCopy={identifiantUtilisateur}
          aria-label="Copier l'adresse email de l'utilisateur"
        >
          <span className="break-all">{identifiantUtilisateur}</span>
        </CopyButton>
      </div>
      <div className="shrink-0">
        <ConfirmationAction
          action={retirerAccèsProjetAction}
          label="Retirer l'accès"
          buttonProps={{
            size: 'small',
            priority: 'tertiary no outline',
            disabled: !peutRetirerAccès,
          }}
          confirmation={{
            title: "Retirer l'accès au projet",
            description: `Êtes-vous sûr de vouloir retirer l'accès de ${identifiantUtilisateur} au projet ?`,
          }}
          formValues={{
            identifiantProjet,
            statutProjet,
            identifiantUtilisateurRetire: identifiantUtilisateur,
          }}
        />
      </div>
    </div>
  );
};
