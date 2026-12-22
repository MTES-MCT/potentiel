import { match } from 'ts-pattern';

import type { Candidature } from '@potentiel-domain/projet';

export const getTypeAutorisationLabel = (type: Candidature.TypeAutorisation.RawType) =>
  match(type)
    .with('ICPE', () => 'ICPE')
    .with('autorisation-d-urbanisme', () => "Autorisation d'urbanisme")
    .with('permis-de-construire', () => 'Permis de construire')
    .with('déclaration-préalable-de-travaux', () => 'Déclaration préalable de travaux')
    .with('autorisation-environnementale', () => 'Autorisation environnementale')
    .exhaustive();
