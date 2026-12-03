import type { DateTime, Email } from '@potentiel-domain/common';

import type { Coordonnées, Localité } from '#candidature';
import type { DocumentProjet } from '#document-projet';

export type ModifierSiteDeProductionOptions = {
  modifiéLe: DateTime.ValueType;
  modifiéPar: Email.ValueType;
  localité: Localité.ValueType;
  coordonnées?: Coordonnées.ValueType;
  raison: string;
  pièceJustificative: DocumentProjet.ValueType | undefined;
};
