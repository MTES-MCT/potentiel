import type { DateTime, Email } from '@potentiel-domain/common';
import type { Candidature, IdentifiantProjet } from '@potentiel-domain/projet';

export type InitierImportPériodeOptions = {
  initiéLe: DateTime.ValueType;
  initiéPar: Email.ValueType;
  instruction: Array<
    { identifiantProjet: IdentifiantProjet.ValueType } & Candidature.Instruction.ValueType
  >;
};
