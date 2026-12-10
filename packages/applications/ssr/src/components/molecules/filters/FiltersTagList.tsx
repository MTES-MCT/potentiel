'use client';

import Tag from '@codegouvfr/react-dsfr/Tag';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { FC } from 'react';

import { FiltersSearchParams } from '@potentiel-applications/routes';

import type { ListFiltersProps } from '@/components/molecules/ListFilters';

export type FiltersTagListProps = {
  filters: ListFiltersProps['filters'];
  searchBarParams?: string;
};

export const FiltersTagList: FC<FiltersTagListProps> = ({ filters, searchBarParams }) => {
  const searchParams = new FiltersSearchParams(useSearchParams());
  const pathname = usePathname();
  const router = useRouter();

  const tagFilters = filters
    .map((filter) => {
      const currentValues = searchParams.getAll(filter.searchParamKey);

      if (currentValues.length === 0) {
        return null;
      }

      return { key: filter.searchParamKey, values: currentValues };
    })
    .filter(Boolean);

  const onDelete = () => {
    const newSearchParams = new URLSearchParams();

    if (searchBarParams) {
      const existingBarSearchValue = searchParams.get(searchBarParams);
      if (existingBarSearchValue) {
        newSearchParams.set(searchBarParams, existingBarSearchValue);
      }
    }

    const url = `${pathname}?${newSearchParams.toString()}`;
    router.push(url);
  };

  return (
    <>
      {tagFilters?.length > 0 && (
        <ul className="flex flex-row flex-wrap gap-1">
          {tagFilters.map((filter) => (
            <li key={`tagFilter-${filter?.key}`}>
              {/* Ne dépasse jamais une ligne */}
              <Tag className="capitalize w-fit truncate">
                {filter?.key} : {<TruncatedText text={filter?.values?.join(', ') ?? ''} />}
              </Tag>
            </li>
          ))}
          {tagFilters?.length > 1 && (
            <li key="tagFilter-delete">
              <DeleteEveryFilterButton onDelete={onDelete} />
            </li>
          )}
        </ul>
      )}
    </>
  );
};

const DeleteEveryFilterButton = ({ onDelete }: { onDelete: () => void }) => (
  <Tag
    iconId="fr-icon-delete-bin-line"
    nativeButtonProps={{
      onClick: () => onDelete(),
    }}
  >
    Effacer les filtres
  </Tag>
);

type Props = { text: string };
const TEXT_MAX_LENGTH = 100;

export const TruncatedText = ({ text }: Props) => {
  if (text.length <= TEXT_MAX_LENGTH) {
    return text;
  }

  return `${text.substring(0, TEXT_MAX_LENGTH)}...`;
};
