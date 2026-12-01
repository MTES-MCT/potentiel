import { match } from 'ts-pattern';

import type { FiltersType } from '@potentiel-domain/utilisateur';

export const getFilterLabel = (value: FiltersType[keyof FiltersType][number]) => {
  return match(value)
    .with('CRE4', () => 'CRE4')
    .with('PPE2', () => 'PPE2')
    .with('pv', () => 'Photovoltaïque')
    .with('eolien', () => 'Éolien')
    .with('hydraulique', () => 'Hydraulique')
    .exhaustive();
};
