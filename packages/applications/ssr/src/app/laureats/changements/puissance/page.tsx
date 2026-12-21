import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import { Lauréat } from '@potentiel-domain/projet';

import {
  commonParamsSchema,
  getPageFilters,
  getStatutDemandeFilter,
  transformToOptionalEnumArray,
} from '@/app/_helpers';
import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { getStatutDemandeLabel } from '@/components/organisms/demande/StatutDemandeBadge';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ChangementPuissanceListPage,
  type ChangementPuissanceListPageProps,
} from './ChangementPuissanceList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Changements de puissance' };

const statutEnum = Lauréat.Puissance.StatutChangementPuissance.statuts;

const paramsSchema = commonParamsSchema
  .pick({ page: true, appelOffre: true, technologie: true, autorite: true })
  .extend({
    nomProjet: z.string().optional(),
    statut: transformToOptionalEnumArray(z.enum(statutEnum)),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;

  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre, statut, autorite, technologie } =
        paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const changements = await mediator.send<Lauréat.Puissance.ListerChangementPuissanceQuery>({
        type: 'Lauréat.Puissance.Query.ListerChangementPuissance',
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
          statut: statut?.length
            ? statut.map(
                (s) => Lauréat.Puissance.StatutChangementPuissance.convertirEnValueType(s).statut,
              )
            : undefined,
          autoritéCompétente: autorite,
          appelOffre: appelOffresFiltrés,
          nomProjet,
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

      const statutFilter = getStatutDemandeFilter(statutEnum, getStatutDemandeLabel);

      const filters: ListFilterItem<SearchParams>[] = [
        statutFilter,
        appelOffreFilter,
        autoriteFilter,
        technologieFilter,
      ];

      return <ChangementPuissanceListPage list={mapToListProps(changements)} filters={filters} />;
    }),
  );
}

const mapToListProps = (
  changements: Lauréat.Puissance.ListerChangementPuissanceReadModel,
): ChangementPuissanceListPageProps['list'] => {
  const pagination = mapToPagination(changements.range);

  return {
    items: changements.items.map((item) => ({
      identifiantProjet: mapToPlainObject(item.identifiantProjet),
      nomProjet: item.nomProjet,
      statut: mapToPlainObject(item.statut),
      miseÀJourLe: mapToPlainObject(item.miseÀJourLe),
      demandéLe: mapToPlainObject(item.demandéLe),
      nouvellePuissance: item.nouvellePuissance,
      unitéPuissance: item.unitéPuissance,
      autoritéCompétente: item.autoritéCompétente
        ? mapToPlainObject(item.autoritéCompétente)
        : undefined,
    })),
    pagination,
    total: changements.total,
  };
};
