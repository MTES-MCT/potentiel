'use client';

import type { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { supprimerDateMiseEnServiceAction } from './supprimerDateMiseEnService.action';

type SupprimerDateMiseEnServiceProps = {
  identifiantProjet: string;
  référenceDossier: Lauréat.Raccordement.RéférenceDossierRaccordement.RawType;
  dateMiseEnService: DateTime.RawType;
};

export const SupprimerDateMiseEnService = ({
  identifiantProjet,
  référenceDossier,
  dateMiseEnService,
}: SupprimerDateMiseEnServiceProps) => {
  return (
    <ConfirmationAction
      action={supprimerDateMiseEnServiceAction}
      label="Supprimer la date de mise en service"
      buttonProps={{
        iconId: 'fr-icon-delete-bin-line',
        className: 'mb-8',
        nativeButtonProps: {
          'aria-label': `Supprimer la date de mise en service pour le dossier ${référenceDossier}`,
        },
      }}
      confirmation={{
        title: 'Supprimer la date de mise en service',
        description: (
          <p>
            Êtes-vous sûr de vouloir supprimer la date de mise en service actuelle{' '}
            <span className="font-semibold">
              {formatDateToText({ date: dateMiseEnService, formatLong: true })}
            </span>{' '}
            du dossier de raccordement <span className="font-semibold">{référenceDossier}</span> ?
          </p>
        ),
      }}
      formValues={{ identifiantProjet, referenceDossier: référenceDossier }}
    />
  );
};
