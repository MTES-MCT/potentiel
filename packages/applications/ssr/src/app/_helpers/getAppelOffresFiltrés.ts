import { AppelOffre } from '@potentiel-domain/appel-offre'; // adaptez l'import

import { getAppelOffresParCycle } from './getAppelOffresParCycle';

export const getAppelOffresFiltrés = async (appelOffreSearchParams?: string[]) => {
  const appelOffresRegroupés = await getAppelOffresParCycle();

  if (!appelOffreSearchParams) {
    return [];
  }

  const cyclesDemandés = appelOffreSearchParams.filter(isCycle);

  const appelOffresFiltrés =
    cyclesDemandés.length > 0
      ? [
          ...cyclesDemandés.flatMap((c) => appelOffresRegroupés[c].map((ao) => ao.id)),
          ...appelOffreSearchParams.filter(isNotCycle),
        ]
      : appelOffreSearchParams;

  return appelOffresFiltrés;
};

export const isCycle = (value: string): value is AppelOffre.Cycle =>
  AppelOffre.cycles.some((cycle) => cycle === value);

const isNotCycle = (value: string): boolean => !AppelOffre.cycles.some((cycle) => cycle === value);
