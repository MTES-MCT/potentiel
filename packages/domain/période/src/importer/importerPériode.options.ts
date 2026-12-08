import type { DateTime, Email } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

export type ImporterPériodeOptions = {
  importéLe: DateTime.ValueType;
  importéPar: Email.ValueType;
  projetsEnErreur: Array<{ identifiantProjet: IdentifiantProjet.ValueType; motif: string }>;
};
