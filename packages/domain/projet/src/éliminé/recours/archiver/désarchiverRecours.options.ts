import type { DateTime, Email } from '@potentiel-domain/common';

export type DésarchiverOptions = {
  dateDésarchivage: DateTime.ValueType;
  identifiantUtilisateur: Email.ValueType;
};
