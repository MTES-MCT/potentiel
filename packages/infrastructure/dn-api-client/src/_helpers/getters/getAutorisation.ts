import { DateTime } from '@potentiel-domain/common';
import type { Candidature } from '@potentiel-domain/projet';

import { type Champs, createDossierAccessor } from '../../graphql/accessor.js';

export const getAutorisation = (champs: Champs): Candidature.Dépôt.RawType['autorisation'] => {
  const typeAutorisationMap: Record<string, Candidature.TypeAutorisation.RawType> = {
    ICPE: 'ICPE',
    "Autorisation d'urbanisme": 'autorisation-d-urbanisme',
    'Autorisation environnementale': 'autorisation-environnementale',
    'Déclaration préalable de travaux': 'déclaration-préalable-de-travaux',
    'Permis de construire': 'permis-de-construire',
  };

  const autorisationAccessor = createDossierAccessor(champs, {
    numéro: `Numéro de l'autorisation`,
    date: `Date d'obtention de l'autorisation`,
    typeAutorisationUrbanisme: `Type de l'autorisation d'urbanisme`,
    typeAutorisationEnvironnementale: `Type de l'autorisation d'urbanisme`,
  });

  const date = autorisationAccessor.getDateValue('date');
  const numéro = autorisationAccessor.getStringValue('numéro');
  const rawType =
    autorisationAccessor.getStringValue('typeAutorisationEnvironnementale') ??
    autorisationAccessor.getStringValue('typeAutorisationUrbanisme');
  const type = rawType && typeAutorisationMap[rawType];
  if (numéro && type && date) {
    return {
      numéro,
      date: DateTime.convertirEnValueType(date).formatter(),
      type,
    };
  }
};
