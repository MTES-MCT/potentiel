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
        label: filter.label,
        key: filter.searchParamKey,
        affects: filter.affects,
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

  const onSingleDelete = (tagName: string, affects?: string[]) => {
    const newSearchParams = new FiltersSearchParams(searchParams.toString());
    newSearchParams.delete(tagName);
    newSearchParams.delete('page');

    if (affects) {
      for (const affected of affects) {
        newSearchParams.delete(affected);
      }
    }

    const url = `${pathname}?${newSearchParams.toString()}`;
    router.push(url);
  };

  return (
    <>
      {tagFilters?.length > 0 && (
        <ul className="flex flex-row flex-wrap gap-1">
          {tagFilters.map(
            (filter) =>
              filter && (
                <li key={`tagFilter-${filter.label}`} className="max-w-full">
                  <Tag
                    className="max-w-full !bg-dsfr-background-actionLow-blueFrance-default !text-dsfr-text-actionHigh-blueFrance-default"
                    dismissible
                    nativeButtonProps={{
                      onClick: () => onSingleDelete(filter.key, filter.affects),
                    }}
                  >
                    <span className="truncate block">
                      {filter.label} : <TruncatedText text={filter.values?.join(', ') ?? ''} />
                    </span>
                  </Tag>
                </li>
              ),
          )}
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
