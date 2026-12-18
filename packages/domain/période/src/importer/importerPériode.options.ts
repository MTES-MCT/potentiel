import type { DateTime, Email } from '@potentiel-domain/common';

export type ImporterPériodeOptions = {
  importéLe: DateTime.ValueType;
  importéPar: Email.ValueType;
  projetsEnErreur: Array<{ numéroCRE: string; motif: string }>;
};
