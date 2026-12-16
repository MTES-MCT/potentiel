import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { Lauréat } from '@potentiel-domain/projet';

import { transformToOptionalEnumArray } from '@/app/_helpers';
import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import {
  commonParamsSchema,
  getPageFilters,
  getStatutDemandeFilter,
} from '@/app/_helpers/getPageFilters';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions, paginationSchema } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { AbandonListPage, type AbandonListPageProps } from './AbandonList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: "Demandes d'abandon" };

const statutEnum = Lauréat.Abandon.StatutAbandon.statuts;

const paramsSchema = commonParamsSchema
  .pick({ appelOffre: true, technologie: true, autorite: true, PPA: true })
  .extend({
    page: paginationSchema,
    recandidature: z
      .string()
      .optional()
      .transform((v) => (v === 'true' ? true : v === 'false' ? false : undefined)),
    nomProjet: z.string().optional(),
    statut: transformToOptionalEnumArray(z.enum(statutEnum)),
    preuveRecandidatureStatut: z.enum(Lauréat.Abandon.StatutPreuveRecandidature.statuts).optional(),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const {
        page,
        recandidature,
        nomProjet,
        appelOffre,
        statut,
        preuveRecandidatureStatut,
        autorite,
        PPA,
        technologie,
      } = paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const abandons = await mediator.send<Lauréat.Abandon.ListerDemandesAbandonQuery>({
        type: 'Lauréat.Abandon.Query.ListerDemandesAbandon',
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
          recandidature: recandidature,
          statut: statut?.length
            ? statut.map((s) => Lauréat.Abandon.StatutAbandon.convertirEnValueType(s).statut)
            : undefined,
          appelOffre: appelOffresFiltrés,
          preuveRecandidatureStatut,
          nomProjet,
          autoritéCompétente: autorite,
          estPartiEnPPA: PPA,
          technologie,
        },
      });

      const {
        appelOffre: appelOffreFilter,
        technologie: technologieFilter,
        autorite: autoriteFilter,
        PPA: PPAFilter,
      } = await getPageFilters({
        appelOffre,
      });

      const statutFilter = getStatutDemandeFilter(statutEnum);

      const filters: ListFilterItem<SearchParams>[] = [
        statutFilter,
        appelOffreFilter,
        autoriteFilter,
        PPAFilter,
        {
          label: 'Recandidature',
          searchParamKey: 'recandidature',
          options: [
            {
              label: 'Avec recandidature',
              value: 'true',
            },
            {
              label: 'Sans recandidature',
              value: 'false',
            },
          ],
          affects: ['preuveRecandidatureStatut'],
        },
        {
          label: 'Preuve de recandidature',
          searchParamKey: 'preuveRecandidatureStatut',
          options: Lauréat.Abandon.StatutPreuveRecandidature.statuts
            .filter((s) => s !== 'non-applicable')
            .map((statut) => ({
              label: statut.replace('-', ' ').toLocaleLowerCase(),
              value: statut,
            })),
        },
        technologieFilter,
      ];

      return <AbandonListPage list={mapToListProps(abandons)} filters={filters} />;
    }),
  );
}

const mapToListProps = (
  readModel: Lauréat.Abandon.ListerDemandesAbandonReadModel,
): AbandonListPageProps['list'] => ({
  items: readModel.items.map(
    ({
      identifiantProjet,
      nomProjet,
      statut,
      miseÀJourLe,
      recandidature,
      preuveRecandidatureStatut,
      demandéLe,
      estPartiEnPPA,
      autoritéCompétente,
    }) => ({
      identifiantProjet: identifiantProjet.formatter(),
      nomProjet,
      statut: statut.formatter(),
      miseÀJourLe: miseÀJourLe.formatter(),
      recandidature,
      preuveRecandidatureStatut: preuveRecandidatureStatut.statut,
      dateDemande: demandéLe.formatter(),
      estPartiEnPPA,
      autoritéCompétente: autoritéCompétente.formatter(),
    }),
  ),
  ...mapToPagination(readModel.range),
  totalItems: readModel.total,
});
