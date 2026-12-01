import type { DateTime, Email } from '@potentiel-domain/common';

import type { DétailCandidature } from '#candidature';

export type ImporterDétailCandidatureOptions = {
  détail: DétailCandidature.RawType;
  importéLe: DateTime.ValueType;
  importéPar: Email.ValueType;
};
