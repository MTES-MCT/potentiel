import { AppelOffre } from '@potentiel-domain/appel-offre';
import type { UserFiltersType } from '@potentiel-domain/utilisateur';

import { getTechnologieTypeLabel } from '@/app/_helpers';

type GetFilterLabelProps = UserFiltersType[keyof UserFiltersType][number];

const isTechnologie = (value: string): value is AppelOffre.Technologie =>
  AppelOffre.technologies.some((technologie) => technologie === value);

export const getFilterLabel = (value: GetFilterLabelProps) =>
  isTechnologie(value) ? getTechnologieTypeLabel(value) : value;
