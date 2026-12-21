import { match } from 'ts-pattern';

import type { Candidature } from '@potentiel-domain/projet';

export const getCandidatureStatutLabel = (statut: Candidature.StatutCandidature.RawType): string =>
  match(statut)
    .with('classé', () => 'Classé')
    .with('éliminé', () => 'Éliminé')
    .exhaustive();
