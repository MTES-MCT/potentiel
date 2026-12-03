import type { DateTime, Email } from '@potentiel-domain/common';
import type { Role } from '@potentiel-domain/utilisateur';

import type { NuméroIdentification } from '#lauréat/producteur';
import type { DocumentProjet, IdentifiantProjet } from '#projet';

export type CorrigerNuméroIdentificationOptions = {
  identifiantProjet: IdentifiantProjet.ValueType;
  identifiantUtilisateur: Email.ValueType;
  rôleUtilisateur: Role.ValueType;
  dateCorrection: DateTime.ValueType;
  pièceJustificative: DocumentProjet.ValueType;
  numéroIdentification: NuméroIdentification.ValueType;
  raison?: string;
};
