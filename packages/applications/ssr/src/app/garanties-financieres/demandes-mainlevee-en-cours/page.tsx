import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import z from 'zod';

import { Lauréat } from '@potentiel-domain/projet';

import {
  commonParamsSchema,
  getMotifDemandeFilter,
  getPageFilters,
  getStatutDemandeFilter,
  transformToOptionalEnumArray,
} from '@/app/_helpers';
import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import { getMotifMainlevéeLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getMotifMainlevéeLabel';
import { getStatutMainlevéeLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/statutMainlevéeLabels';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ListeDemandeMainlevéePage,
  type ListeDemandeMainlevéeProps,
} from './ListeDemandeMainlevée.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = {
  title: 'Demandes de mainlevée des garanties financières',
};

const paramsSchema = commonParamsSchema
  .pick({ page: true, appelOffre: true, technologie: true })
  .extend({
    statut: transformToOptionalEnumArray(
      z.enum(Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.statuts),
    ),
    motif: z
      .enum(Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.motifs)
      .optional(),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, motif, statut, technologie } = paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const demandeMainlevéeDesGarantiesFinancières =
        await mediator.send<Lauréat.GarantiesFinancières.ListerMainlevéesQuery>({
          type: 'Lauréat.GarantiesFinancières.Query.ListerMainlevées',
          data: {
            identifiantUtilisateur: utilisateur.identifiantUtilisateur.email,
            appelOffre: appelOffresFiltrés,
            technologie,
            motif: motif
              ? Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.convertirEnValueType(
                  motif,
                ).motif
              : undefined,
            statut: statut?.length
              ? statut.map(
                  (s) =>
                    Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.convertirEnValueType(
                      s,
                    ).statut,
                )
              : undefined,
            range: mapToRangeOptions({
              currentPage: page,
              itemsPerPage: 10,
            }),
          },
        });

      const { appelOffre: appelOffreFilter, technologie: technologieFilter } = await getPageFilters(
        {
          appelOffre,
        },
      );

      const statutFilter = getStatutDemandeFilter(
        Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.statuts,
        getStatutMainlevéeLabel,
      );

      const motifFilter = getMotifDemandeFilter(
        Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.motifs,
        getMotifMainlevéeLabel,
      );

      const filters: ListFilterItem<SearchParams>[] = [
        statutFilter,
        motifFilter,
        appelOffreFilter,
        technologieFilter,
      ];

      return (
        <ListeDemandeMainlevéePage
          list={mapToListProps(demandeMainlevéeDesGarantiesFinancières)}
          filters={filters}
        />
      );
    }),
  );
}

const mapToListProps = ({
  items,
  range,
  total,
}: Lauréat.GarantiesFinancières.ListerMainlevéesReadModel): ListeDemandeMainlevéeProps['list'] => {
  const mappedItems = items.map(
    ({
      appelOffre,
      demande,
      dernièreMiseÀJour,
      identifiantProjet,
      motif,
      nomProjet,
      statut,
      estPartiEnPPA,
    }) => ({
      identifiantProjet: identifiantProjet.formatter(),
      motif: motif.motif,
      statut: statut.statut,
      estPartiEnPPA,
      demandéLe: demande?.demandéeLe.formatter(),
      nomProjet,
      misÀJourLe: dernièreMiseÀJour.date.formatter(),
      appelOffre,
    }),
  );

  return {
    items: mappedItems,
    totalItems: total,
    ...mapToPagination(range, 10),
  };
};
