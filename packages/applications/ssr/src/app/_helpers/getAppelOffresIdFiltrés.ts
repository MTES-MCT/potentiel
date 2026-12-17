import { AppelOffre } from '@potentiel-domain/appel-offre'; // adaptez l'import

import { getAppelOffresIdParCycle } from './getAppelOffresIdParCycle';

export const getAppelOffresIdFiltrés = async (appelOffreSearchParams?: string[]) => {
  const appelOffresRegroupés = await getAppelOffresIdParCycle();

  if (!appelOffreSearchParams) {
    return [];
  }

  const cyclesDemandés = appelOffreSearchParams.filter(isCycle);

  const appelOffresFiltrés =
    cyclesDemandés.length > 0
      ? [
          ...cyclesDemandés.flatMap((c) => appelOffresRegroupés[c]),
          ...appelOffreSearchParams.filter(isNotCycle),
        ]
      : appelOffreSearchParams;

  return appelOffresFiltrés;
};

export const isCycle = (value: string): value is AppelOffre.Cycle =>
  AppelOffre.cycles.some((cycle) => cycle === value);

const isNotCycle = (value: string): boolean => !AppelOffre.cycles.some((cycle) => cycle === value);
