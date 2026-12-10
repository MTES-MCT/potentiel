import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { RedirectType, redirect } from 'next/navigation';
import { z } from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { AppelOffre } from '@potentiel-domain/appel-offre';
import { Lauréat } from '@potentiel-domain/projet';

import {
  getAutoritéCompétenteLabel,
  getTechnologieTypeLabel,
  optionalStringArray,
  transformToOptionalEnumArray,
} from '@/app/_helpers';
import { getAppelOffresParCycle } from '@/app/_helpers/getAppelOffresParCycle';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { AbandonListPage, type AbandonListPageProps } from './AbandonList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: "Demandes d'abandon" };

const paramsSchema = z.object({
  page: z.coerce.number().int().optional().default(1),
  recandidature: z
    .string()
    .optional()
    .transform((v) => (v === 'true' ? true : v === 'false' ? false : undefined)),
  nomProjet: z.string().optional(),
  appelOffre: optionalStringArray,
  statut: transformToOptionalEnumArray(z.enum(Lauréat.Abandon.StatutAbandon.statuts)),
  preuveRecandidatureStatut: z.enum(Lauréat.Abandon.StatutPreuveRecandidature.statuts).optional(),
  autorite: z.enum(Lauréat.Abandon.AutoritéCompétente.autoritésCompétentes).optional(),
  PPA: z.stringbool().optional(),
  cycle: transformToOptionalEnumArray(z.enum(AppelOffre.cycles)),
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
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
        cycle,
        technologie,
      } = paramsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();
      const appelOffresFiltrésParCycle = cycle
        ? cycle.flatMap((c) => appelOffresRegroupés[c])
        : appelOffresRegroupés.total;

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
          appelOffre: appelOffre ? appelOffre : appelOffresFiltrésParCycle,
          preuveRecandidatureStatut,
          nomProjet,
          autoritéCompétente: autorite,
          estPartiEnPPA: PPA,
          technologie,
        },
      });

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: 'Statut',
          searchParamKey: 'statut',
          options: Lauréat.Abandon.StatutAbandon.statuts
            .filter((s) => s !== 'inconnu')
            .sort((a, b) => a.localeCompare(b))
            .map((statut) => ({
              label: statut.replace('-', ' ').toLocaleLowerCase(),
              value: statut,
            })),
          multiple: { selectAll: true },
        },
        {
          label: "Cycle d'appels d'offres",
          searchParamKey: 'cycle',
          options: [
            { label: 'PPE2', value: 'PPE2' },
            { label: 'CRE4', value: 'CRE4' },
          ],
          multiple: true,
        },
        {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffresFiltrésParCycle.map((appelOffre) => ({
            label: appelOffre,
            value: appelOffre,
          })),
          multiple: { search: true, selectAll: true },
        },
        {
          label: 'Autorité compétente',
          searchParamKey: 'autorite',
          options: Lauréat.Abandon.AutoritéCompétente.autoritésCompétentes.map((autorité) => ({
            label: getAutoritéCompétenteLabel(autorité),
            value: autorité,
          })),
        },
        {
          label: 'PPA',
          searchParamKey: 'PPA',
          options: [
            { label: 'Oui', value: 'true' },
            { label: 'Non', value: 'false' },
          ],
        },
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
        {
          label: 'Technologie',
          searchParamKey: 'technologie',
          options: AppelOffre.technologies.map((technologie) => ({
            label: getTechnologieTypeLabel(technologie),
            value: technologie,
          })),
          multiple: true,
        },
      ];

      // on retire le searchParam "appelOffre" si l'AO ne fait pas partie du cycle passé en searchParam
      if (
        appelOffre?.length &&
        cycle &&
        !appelOffresFiltrésParCycle.find((ao) => appelOffre.includes(ao))
      ) {
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete('appelOffre');
        redirect(`${Routes.Abandon.lister()}?${newSearchParams}`, RedirectType.replace);
      }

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
