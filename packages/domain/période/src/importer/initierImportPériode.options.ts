import type { DateTime, Email } from '@potentiel-domain/common';
import type { Candidature } from '@potentiel-domain/projet';

export type InitierImportPériodeOptions = {
  initiéLe: DateTime.ValueType;
  initiéPar: Email.ValueType;
  instruction: Array<{ numéroCRE: string } & Candidature.Instruction.ValueType>;
};
