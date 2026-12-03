import type { DateTime, Email } from '@potentiel-domain/common';

import type { TypologieInstallation } from '#candidature';
import type { DocumentProjet } from '#document-projet';

export type ModifierTypologieInstallationOptions = {
  identifiantUtilisateur: Email.ValueType;
  typologieInstallation: TypologieInstallation.ValueType[];
  dateModification: DateTime.ValueType;
  raison: string;
  pièceJustificative?: DocumentProjet.ValueType;
};
