import type { DateTime, Email } from '@potentiel-domain/common';

import type { NuméroIdentification } from '#lauréat/producteur';
import type { DocumentProjet, IdentifiantProjet } from '#projet';

export type EnregistrerChangementProducteurOptions = {
  identifiantProjet: IdentifiantProjet.ValueType;
  identifiantUtilisateur: Email.ValueType;
  producteur: string;
  dateChangement: DateTime.ValueType;
  pièceJustificative: DocumentProjet.ValueType;
  numéroIdentification?: NuméroIdentification.ValueType;
  raison?: string;
};
