import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import type { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';

import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import { getGarantiesFinancièresTypeLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getGarantiesFinancièresTypeLabel';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions, paginationSchema } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ListDépôtsGarantiesFinancièresPage,
  type ListDépôtsGarantiesFinancièresProps,
} from './ListerDépôtsEnCoursGarantiesFinancières.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

const searchParamsSchema = commonParamsSchema.pick({ appelOffre: true, technologie: true }).extend({
  page: paginationSchema,
});

type SearchParams = keyof z.infer<typeof searchParamsSchema>;

export const metadata: Metadata = { title: 'Garanties financières à valider' };

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, technologie } = searchParamsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const dépôtsEnCoursGarantiesFinancières =
        await mediator.send<Lauréat.GarantiesFinancières.ListerDépôtsGarantiesFinancièresQuery>({
          type: 'Lauréat.GarantiesFinancières.Query.ListerDépôtsGarantiesFinancières',
          data: {
            identifiantUtilisateur: utilisateur.identifiantUtilisateur.email,
            appelOffre: appelOffresFiltrés,
            technologie,
            range: mapToRangeOptions({
              currentPage: page,
            }),
          },
        });

      const { appelOffre: appelOffreFilter, technologie: technologieFilter } = await getPageFilters(
        {
          appelOffre,
        },
      );

      const filters: ListFilterItem<SearchParams>[] = [appelOffreFilter, technologieFilter];

      return (
        <ListDépôtsGarantiesFinancièresPage
          list={mapToListProps(dépôtsEnCoursGarantiesFinancières)}
          filters={filters}
          role={mapToPlainObject(utilisateur.rôle)}
        />
      );
    }),
  );
}

const mapToListProps = ({
  items,
  range,
  total,
}: Lauréat.GarantiesFinancières.ListerDépôtsGarantiesFinancièresReadModel): ListDépôtsGarantiesFinancièresProps['list'] => {
  const mappedItems = items.map(
    ({
      identifiantProjet,
      nomProjet,
      dépôt: { type, dateÉchéance, dernièreMiseÀJour },
      estPartiEnPPA,
    }) => ({
      identifiantProjet: identifiantProjet.formatter(),
      nomProjet,
      estPartiEnPPA,
      misÀJourLe: dernièreMiseÀJour.date.formatter(),
      type: getGarantiesFinancièresTypeLabel(type.type),
      dateÉchéance: dateÉchéance?.formatter(),
    }),
  );

  return {
    items: mappedItems,
    totalItems: total,
    ...mapToPagination(range, 10),
  };
};
