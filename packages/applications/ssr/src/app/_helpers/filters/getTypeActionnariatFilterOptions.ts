import { Candidature } from '@potentiel-domain/projet';

import { getActionnariatTypeLabel } from '../getActionnariatTypeLabel';
import { isCycle } from '../getAppelOffresIdFiltrés';

const CRE4_OPTIONS = Candidature.TypeActionnariat.cre4Types.map((t) => ({
  label: getActionnariatTypeLabel(t),
  value: t,
}));

const PPE2_OPTIONS = Candidature.TypeActionnariat.ppe2Types
  .filter((type) => type !== 'financement-collectif-et-gouvernance-partagée')
  .map((t) => ({
    label: getActionnariatTypeLabel(t),
    value: t,
  }));

export const getTypeActionnariatFilterOptions = (appelOffreSearchParams?: string[]) => {
  const cyclesDemandés = appelOffreSearchParams?.filter(isCycle);

  if (cyclesDemandés?.length === 1) {
    return cyclesDemandés[0] === 'CRE4' ? CRE4_OPTIONS : PPE2_OPTIONS;
  }

  return Candidature.TypeActionnariat.types
    .filter((type) => type !== 'financement-collectif-et-gouvernance-partagée')
    .map((t) => ({
      label: getActionnariatTypeLabel(t),
      value: t,
    }));
};
