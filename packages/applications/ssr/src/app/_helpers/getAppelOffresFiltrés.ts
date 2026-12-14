import { AppelOffre } from '@potentiel-domain/appel-offre'; // adaptez l'import

import type { AppelOffresParCycle } from './getAppelOffresParCycle';

export const filtrerAppelsOffres = (
  appelOffresParCycle: AppelOffresParCycle,
  appelOffreSearchParams?: string[],
) => {
  if (!appelOffreSearchParams) {
    return [];
  }

  const cyclesDemandés = appelOffreSearchParams.filter(isCycle) ?? [];

  const appelOffresFiltrés =
    cyclesDemandés.length > 0
      ? cyclesDemandés.flatMap((c) => appelOffresParCycle[c])
      : appelOffreSearchParams;

  return [...appelOffresFiltrés, ...appelOffreSearchParams];
};

const isCycle = (value: string): value is AppelOffre.Cycle =>
  AppelOffre.cycles.some((cycle) => cycle === value);
