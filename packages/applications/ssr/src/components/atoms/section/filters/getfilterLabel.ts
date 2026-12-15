import { match } from 'ts-pattern';

import type { UserFiltersType } from '@potentiel-domain/utilisateur';

export const getFilterLabel = (value: UserFiltersType[keyof UserFiltersType][number]) => {
  return match(value)
    .with('CRE4', () => 'CRE4')
    .with('PPE2', () => 'PPE2')
    .with('pv', () => 'Photovoltaïque')
    .with('eolien', () => 'Éolien')
    .with('hydraulique', () => 'Hydroélectrique')
    .exhaustive();
};
