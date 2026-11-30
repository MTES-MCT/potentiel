import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { RedirectType, redirect } from 'next/navigation';
import { z } from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { AppelOffre } from '@potentiel-domain/appel-offre';
import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';

import { transformToOptionalEnumArray } from '@/app/_helpers';
import { optionalStringArray } from '@/app/_helpers/optionalStringArray';
import { getGarantiesFinancièresTypeLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getGarantiesFinancièresTypeLabel';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ListDépôtsGarantiesFinancièresPage,
  type ListDépôtsGarantiesFinancièresProps,
} from './ListerDépôtsEnCoursGarantiesFinancières.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

const searchParamsSchema = z.object({
  page: z.coerce.number().default(1),
  appelOffre: optionalStringArray,
  cycles: transformToOptionalEnumArray(z.enum(AppelOffre.cycles)),
});

type SearchParams = keyof z.infer<typeof searchParamsSchema>;

export const metadata: Metadata = { title: 'Garanties financières à valider' };

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, cycles } = searchParamsSchema.parse(searchParams);

      const dépôtsEnCoursGarantiesFinancières =
        await mediator.send<Lauréat.GarantiesFinancières.ListerDépôtsGarantiesFinancièresQuery>({
          type: 'Lauréat.GarantiesFinancières.Query.ListerDépôtsGarantiesFinancières',
          data: {
            identifiantUtilisateur: utilisateur.identifiantUtilisateur.email,
            ...(appelOffre && { appelOffre }),
            cycles,
            range: mapToRangeOptions({
              currentPage: page,
            }),
          },
        });

      const appelOffresFiltrésParCycle = await mediator.send<AppelOffre.ListerAppelOffreQuery>({
        type: 'AppelOffre.Query.ListerAppelOffre',
        data: {
          cycles,
        },
      });

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: "Cycle d'appels d'offres",
          searchParamKey: 'cycles',
          options: [
            { label: 'PPE2', value: 'PPE2' },
            { label: 'CRE4', value: 'CRE4' },
          ],
        },
        {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffresFiltrésParCycle.items.map((appelOffre) => ({
            label: appelOffre.id,
            value: appelOffre.id,
          })),
          multiple: true,
        },
      ];

      // on retire le searchParam "appelOffre" si l'AO ne fait pas partie du cycle passé en searchParam
      // viovio à améliorer
      if (
        appelOffre?.length &&
        cycles &&
        !appelOffresFiltrésParCycle.items.find((ao) => appelOffre.includes(ao.id))
      ) {
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete('appelOffre');
        redirect(
          `${Routes.GarantiesFinancières.dépôt.lister()}?${newSearchParams}`,
          RedirectType.replace,
        );
      }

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
