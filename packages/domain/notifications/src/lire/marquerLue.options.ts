import type { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

export type MarquerLueOptions = {
  domaine: string;
  identifiantProjet: IdentifiantProjet.ValueType;
  date: DateTime.ValueType;
};
