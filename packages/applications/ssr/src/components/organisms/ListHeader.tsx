import type { FC } from 'react';

import { FiltersTagList } from '../molecules/filters/FiltersTagList';
import type { ListFiltersProps } from '../molecules/ListFilters';

export type ListHeaderProps = {
  filters: ListFiltersProps['filters'];
  totalCount: number;
  searchBarParams?: string;
};

export const ListHeader: FC<ListHeaderProps> = ({ filters, totalCount, searchBarParams }) => (
  <div className="flex flex-col min-h-9 md:flex-row md:items-end md:justify-between gap-3">
    <FiltersTagList filters={filters} searchBarParams={searchBarParams} />
    <p className="shrink-0 font-semibold text-nowrap ml-auto">Total : {totalCount}</p>
  </div>
);
