import type { DateTime, Email } from '@potentiel-domain/common';

import type { RéférenceDossierRaccordement } from '#lauréat/raccordement';

export type TransmettreDemandeOptions = {
  dateQualification: DateTime.ValueType;
  référenceDossier: RéférenceDossierRaccordement.ValueType;
  transmisePar: Email.ValueType;
  transmiseLe: DateTime.ValueType;
  formatAccuséRéception?: string;
};

export type VérifierQueLaDemandeComplètePeutÊtreTransmiseProps = Pick<
  TransmettreDemandeOptions,
  'dateQualification' | 'référenceDossier'
>;
