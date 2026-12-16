import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import { Éliminé } from '@potentiel-domain/projet';

import { transformToOptionalEnumArray } from '@/app/_helpers';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getAppelOffresFiltrés } from '../_helpers/getAppelOffresFiltrés';
import { getAppelOffresParCycle } from '../_helpers/getAppelOffresParCycle';
import { commonParamsSchema, getPageFilters } from '../_helpers/getPageFilters';
import { RecoursListPage } from './RecoursList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Demandes de recours' };

const paramsSchema = commonParamsSchema.pick({ appelOffre: true, technologie: true }).extend({
  page: z.coerce.number().int().optional().default(1),
  nomProjet: z.string().optional(),
  statut: transformToOptionalEnumArray(z.enum(Éliminé.Recours.StatutRecours.statuts)),
});

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre, statut, technologie } = paramsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();

      const appelOffresFiltrés = getAppelOffresFiltrés(appelOffresRegroupés, appelOffre);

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

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: 'Statut',
          searchParamKey: 'statut',
          options: Éliminé.Recours.StatutRecours.statuts
            .filter((statut) => statut !== 'inconnu')
            .sort((a, b) => a.localeCompare(b))
            .map((statut) => ({
              label: statut.replace('-', ' ').toLocaleLowerCase(),
              value: statut,
            })),
        },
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
