import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { Candidature } from '@potentiel-domain/projet';

import { getActionnariatTypeLabel } from '../getActionnariatTypeLabel';

export const getTypeActionnariatFilterOptions = (
  cycleAppelOffre?: AppelOffre.ConsulterAppelOffreReadModel['cycleAppelOffre'],
) =>
  cycleAppelOffre === 'PPE2'
    ? Candidature.TypeActionnariat.ppe2Types
        .filter((type) => type !== 'financement-collectif-et-gouvernance-partagée')
        .map((t) => ({
          label: getActionnariatTypeLabel(t),
          value: t,
        }))
    : cycleAppelOffre === 'CRE4'
      ? Candidature.TypeActionnariat.cre4Types.map((t) => ({
          label: getActionnariatTypeLabel(t),
          value: t,
        }))
      : Candidature.TypeActionnariat.typesActionnariat
          .filter((type) => type !== 'financement-collectif-et-gouvernance-partagée')
          .map((t) => ({
            label: getActionnariatTypeLabel(t),
            value: t,
          }));
