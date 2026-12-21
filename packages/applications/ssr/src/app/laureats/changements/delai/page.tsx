import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import { Lauréat } from '@potentiel-domain/projet';

import {
  commonParamsSchema,
  getMotifDemandeFilter,
  getPageFilters,
  getStatutDemandeFilter,
  transformToOptionalEnumArray,
} from '@/app/_helpers';
import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import {
  DemandeDélaiListPage,
  type DemandeDélaiListPageProps,
} from '@/app/laureats/changements/delai/DemandeDélaiList.page';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { getStatutDemandeLabel } from '@/components/organisms/demande/StatutDemandeBadge';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getMotifDemandeDélaiLabel } from '../../[identifiant]/delai/_helpers/getMotifDemandeDélaiLabel';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Demandes de délai' };

const paramsSchema = commonParamsSchema
  .pick({ page: true, appelOffre: true, technologie: true, autorite: true })
  .extend({
    nomProjet: z.string().optional(),
    statut: transformToOptionalEnumArray(z.enum(Lauréat.Délai.StatutDemandeDélai.statuts)),
    motif: z.enum(Lauréat.Délai.MotifDemandeDélai.motifs).optional(),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre, statut, autorite, motif, technologie } =
        paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const changements = await mediator.send<Lauréat.Délai.ListerDemandeDélaiQuery>({
        type: 'Lauréat.Délai.Query.ListerDemandeDélai',
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
          statuts: statut?.length
            ? statut.map((s) => Lauréat.Délai.StatutDemandeDélai.convertirEnValueType(s).statut)
            : undefined,
          appelOffre: appelOffresFiltrés,
          nomProjet,
          autoritéCompétente: autorite,
          motif,
          technologie,
        },
      });

      const {
        appelOffre: appelOffreFilter,
        technologie: technologieFilter,
        autorite: autoriteFilter,
      } = await getPageFilters({
        appelOffre,
      });

      const statutFilter = getStatutDemandeFilter(
        Lauréat.Délai.StatutDemandeDélai.statuts,
        getStatutDemandeLabel,
      );

      const motifFilter = getMotifDemandeFilter(
        Lauréat.Délai.MotifDemandeDélai.motifs,
        getMotifDemandeDélaiLabel,
      );

      const filters: ListFilterItem<SearchParams>[] = [
        statutFilter,
        appelOffreFilter,
        autoriteFilter,
        motifFilter,
        technologieFilter,
      ];

      return <DemandeDélaiListPage list={mapToListProps(changements)} filters={filters} />;
    }),
  );
}

const mapToListProps = (
  changements: Lauréat.Délai.ListerDemandeDélaiReadModel,
): DemandeDélaiListPageProps['list'] => ({
  items: changements.items.map(
    ({
      identifiantProjet,
      nomProjet,
      statut,
      miseÀJourLe,
      demandéLe,
      nombreDeMois,
      autoritéCompétente,
      motif,
    }) => ({
      identifiantProjet: mapToPlainObject(identifiantProjet),
      nomProjet,
      statut: mapToPlainObject(statut),
      miseÀJourLe: mapToPlainObject(miseÀJourLe),
      demandéLe: mapToPlainObject(demandéLe),
      nombreDeMois,
      autoritéCompétente: mapToPlainObject(autoritéCompétente),
      motif,
    }),
  ),
  pagination: mapToPagination(changements.range),
  total: changements.total,
});
