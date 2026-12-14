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

      return {
        key: filter.searchParamKey,
        values: currentValues.map(
          (v) => filter.options.find((option) => option.value === v)?.label,
        ),
      };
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
            <li key={`tagFilter-${filter?.key}`} className="max-w-full">
              <Tag className="capitalize max-w-full">
                <span className="truncate block">
                  {filter?.key} : <TruncatedText text={filter?.values?.join(', ') ?? ''} />
                </span>
              </Tag>
            </li>
          ))}
          <li key="tagFilter-delete">
            <DeleteEveryFilterButton onDelete={onDelete} />
          </li>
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
const TEXT_MAX_LENGTH = 60;

export const TruncatedText = ({ text }: Props) => {
  if (text.length <= TEXT_MAX_LENGTH) {
    return text;
  }

  return `${text.substring(0, TEXT_MAX_LENGTH)}...`;
};
