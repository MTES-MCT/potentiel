import { mediator } from 'mediateur';
import { cache } from 'react';
import z from 'zod';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import { Candidature, Lauréat } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { paginationSchema } from '@/utils/pagination';
import { getTypeActionnariatFilterOptions } from './filters/getTypeActionnariatFilterOptions';
import { getAppelOffresIdParCycle } from './getAppelOffresIdParCycle';
import { autoritésCompétentes, getAutoritéCompétenteLabel } from './getAutoritéCompétenteLabel';
import { getStatutLauréatLabel } from './getStatutLauréatLabel';
import { getTechnologieTypeLabel } from './getTechnologieTypeLabel';
import { optionalStringArray } from './optionalStringArray';
import { transformToOptionalEnumArray } from './transformToOptionalEnumArray';

export const commonParamsSchema = z.object({
  page: paginationSchema,
  appelOffre: optionalStringArray,
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
  autorite: z.enum(autoritésCompétentes).optional(),
  statutProjet: transformToOptionalEnumArray(z.enum(Lauréat.StatutLauréat.statuts)),
  PPA: z.stringbool().optional(),
  typeActionnariat: transformToOptionalEnumArray(z.enum(Candidature.TypeActionnariat.types)),
  periode: z.string().optional(),
  famille: z.string().optional(),
});

type CommonParamsKeys = Exclude<keyof z.infer<typeof commonParamsSchema>, 'page'>;

type FilterValues = { appelOffre?: string[]; periode?: string };

export const getPageFilters = async <TKeys extends CommonParamsKeys>(
  props: FilterValues,
  /** List of filters to include in the page filters, in the order they should appear */
  filters: Array<TKeys>,
): Promise<Array<ListFilterItem<TKeys>>> => {
  const appelOffresRegroupés = await getAppelOffresIdParCycle();

  const appelOffreFiltrés =
    props.appelOffre?.length === 1
      ? await getSingleAppelOffresComplet(props.appelOffre[0])
      : undefined;

  const périodeOptions =
    appelOffreFiltrés?.périodes.map(({ title, id }) => ({
      label: title,
      value: id,
    })) ?? [];

  const périodeFiltrée = appelOffreFiltrés?.périodes.find((p) => p.id === props.periode);

  const familleOptions =
    périodeFiltrée?.familles.map(({ title, id }) => ({
      label: title,
      value: id,
    })) ?? [];

  const appelOffresOptions = [...AppelOffre.cycles, ...appelOffresRegroupés.total];

  const pageFilters: Record<CommonParamsKeys, ListFilterItem<CommonParamsKeys>> = {
    appelOffre: {
      label: `Appel d'offres`,
      searchParamKey: 'appelOffre',
      options: appelOffresOptions.map((ao) => ({
        label: ao,
        value: ao,
      })),
      multiple: { search: true },
      affects: ['periode', 'famille'],
    },
    technologie: {
      label: 'Technologie',
      searchParamKey: 'technologie',
      options: AppelOffre.technologies.map((technologie) => ({
        label: getTechnologieTypeLabel(technologie),
        value: technologie,
      })),
      multiple: true,
    },
    autorite: {
      label: 'Autorité compétente',
      searchParamKey: 'autorite',
      options: autoritésCompétentes.map((autorité) => ({
        label: getAutoritéCompétenteLabel(autorité),
        value: autorité,
      })),
    },
    statutProjet: {
      label: 'Statut du projet',
      searchParamKey: 'statutProjet',
      options: Lauréat.StatutLauréat.statuts.map((value) => ({
        label: getStatutLauréatLabel(value),
        value,
      })),
      multiple: true,
    },
    PPA: {
      label: 'PPA',
      searchParamKey: 'PPA',
      options: [
        { label: 'Oui', value: 'true' },
        { label: 'Non', value: 'false' },
      ],
    },
    typeActionnariat: {
      label: "Type d'actionnariat",
      searchParamKey: 'typeActionnariat',
      options: getTypeActionnariatFilterOptions(props.appelOffre),
      multiple: true,
    },
    periode: {
      label: 'Période',
      searchParamKey: 'periode',
      options: périodeOptions,
      affects: ['famille'],
    },
    famille: {
      label: 'Famille',
      searchParamKey: 'famille',
      options: familleOptions,
    },
  };

  return filters.map((filter) => pageFilters[filter] as ListFilterItem<TKeys>);
};

export const getStatutDemandeFilter = <TStatut extends string>(
  statuts: ReadonlyArray<TStatut>,
  getLabel: (statut: TStatut) => string,
): ListFilterItem<'statut'> => ({
  label: 'Statut',
  searchParamKey: 'statut',
  options: statuts
    .filter((s) => s !== 'inconnu')
    .toSorted((a, b) => a.localeCompare(b))
    .map((statut) => {
      return {
        label: getLabel(statut),
        value: statut,
      };
    }),
  multiple: true,
});

export const getMotifDemandeFilter = <TMotif extends string>(
  motifs: ReadonlyArray<TMotif>,
  getLabel: (motif: TMotif) => string,
): ListFilterItem<'motif'> => ({
  label: 'Motif',
  searchParamKey: 'motif',
  options: motifs.map((motif) => ({
    label: getLabel(motif),
    value: motif,
  })),
});

type AppelOffreParCycle = { id: string; périodes: AppelOffre.Periode[] };

export const getSingleAppelOffresComplet = cache(
  async (identifiantAppelOffre: string): Promise<AppelOffreParCycle | undefined> => {
    const appelOffre = await mediator.send<AppelOffre.ConsulterAppelOffreQuery>({
      type: 'AppelOffre.Query.ConsulterAppelOffre',
      data: { identifiantAppelOffre },
    });

    if (Option.isNone(appelOffre)) {
      return undefined;
    }

    return { id: appelOffre.id, périodes: appelOffre.periodes };
  },
);
