import { match, P } from 'ts-pattern';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import type { UserFiltersType } from '@potentiel-domain/utilisateur';

import { getTechnologieTypeLabel } from '@/app/_helpers';

export const getFilterLabel = (value: UserFiltersType[keyof UserFiltersType][number]) => {
  return match(value)
    .with('CRE4', () => 'CRE4')
    .with('PPE2', () => 'PPE2')
    .with(P.union(...AppelOffre.technologies), getTechnologieTypeLabel)
    .exhaustive();
};
