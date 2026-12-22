import clsx from 'clsx';
import type { FC } from 'react';

import { ListPagination } from './ListPagination';
import { Tile } from './Tile';

type ListProps<TItem> = {
  items: Array<TItem & { key: string; itemClassName?: string }>;
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  ItemComponent: FC<Omit<TItem, 'key' | 'itemClassName'>>;
};

export const List = <TItem,>({
  items,
  currentPage,
  totalItems,
  itemsPerPage,
  ItemComponent,
}: ListProps<TItem>) => (
  <>
    <ul>
      {items.map(({ key, itemClassName, ...item }) => (
        <li className="mb-6" key={key}>
          <Tile
            className={clsx(
              itemClassName,
              'flex flex-col md:flex-row md:justify-between',
            )}
          >
            <ItemComponent {...item} />
          </Tile>
        </li>
      ))}
    </ul>
    <ListPagination currentPage={currentPage} totalItems={totalItems} itemsPerPage={itemsPerPage} />
  </>
);
