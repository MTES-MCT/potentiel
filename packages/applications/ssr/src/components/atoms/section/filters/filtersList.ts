import { AppelOffre } from '@potentiel-domain/appel-offre';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import type { DéfinirFiltresFormKeys } from './définirFiltres.action';
import { getFilterLabel } from './getFilterLabel';

type GetFiltersListProps = {
  appelOffres: Array<string>;
};

export const getFiltersList = ({
  appelOffres,
}: GetFiltersListProps): ListFilterItem<DéfinirFiltresFormKeys>[] => [
  {
    label: 'Technologie',
    searchParamKey: 'technologie',
    options: AppelOffre.technologies.map((t) => ({
      label: getFilterLabel(t),
      value: t,
    })),
  },
  {
    label: "Appel d'offres",
    searchParamKey: 'appelOffre',
    options: appelOffres.map((ao) => ({
      label: getFilterLabel(ao),
      value: ao,
    })),
    multiple: { selectAll: true },
  },
];
