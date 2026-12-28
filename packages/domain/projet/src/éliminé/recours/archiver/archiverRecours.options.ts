import type { DateTime, Email } from '@potentiel-domain/common';

export type ArchiverOptions = {
  dateArchivage: DateTime.ValueType;
  identifiantUtilisateur: Email.ValueType;
};
