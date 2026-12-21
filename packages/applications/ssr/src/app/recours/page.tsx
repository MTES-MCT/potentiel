import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import { Éliminé } from '@potentiel-domain/projet';

import {
  commonParamsSchema,
  getPageFilters,
  getStatutDemandeFilter,
  transformToOptionalEnumArray,
} from '@/app/_helpers';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { getStatutDemandeLabel } from '@/components/organisms/demande/StatutDemandeBadge';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getAppelOffresIdFiltrés } from '../_helpers/getAppelOffresIdFiltrés';
import { RecoursListPage } from './RecoursList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Demandes de recours' };

const statutEnum = Éliminé.Recours.StatutRecours.statuts;

const paramsSchema = commonParamsSchema
  .pick({ page: true, appelOffre: true, technologie: true })
  .extend({
    nomProjet: z.string().optional(),
    statut: transformToOptionalEnumArray(z.enum(statutEnum)),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre, statut, technologie } = paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const { items, range, total } =
        await mediator.send<Éliminé.Recours.ListerDemandeRecoursQuery>({
          type: 'Éliminé.Recours.Query.ListerDemandeRecours',
          data: {
            utilisateur: utilisateur.identifiantUtilisateur.email,
            range: mapToRangeOptions({
              currentPage: page,
              itemsPerPage: 10,
            }),
            statut: statut?.length
              ? statut.map((s) => Éliminé.Recours.StatutRecours.convertirEnValueType(s).statut)
              : undefined,
            appelOffre: appelOffresFiltrés,
            nomProjet,
            technologie,
          },
        });

      const { appelOffre: appelOffreFilter, technologie: technologieFilter } = await getPageFilters(
        {
          appelOffre,
        },
      );
      const statutFilter = getStatutDemandeFilter(statutEnum, getStatutDemandeLabel);

      const filters: ListFilterItem<SearchParams>[] = [
        statutFilter,
        appelOffreFilter,
        technologieFilter,
      ];

      return (
        <RecoursListPage
          items={mapToPlainObject(items)}
          pagination={mapToPagination(range)}
          total={total}
          filters={filters}
        />
      );
    }),
  );
}
