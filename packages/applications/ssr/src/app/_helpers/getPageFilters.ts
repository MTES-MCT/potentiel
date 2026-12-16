import z from 'zod';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import { Candidature, Lauréat } from '@potentiel-domain/projet';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { getTypeActionnariatFilterOptions } from './filters/getTypeActionnariatFilterOptions';
import { getAppelOffresFiltrés } from './getAppelOffresFiltrés';
import { type AppelOffresParCycle, getAppelOffresParCycle } from './getAppelOffresParCycle';
import { autoritésCompétentes, getAutoritéCompétenteLabel } from './getAutoritéCompétenteLabel';
import { getStatutLauréatLabel } from './getStatutLauréatLabel';
import { getTechnologieTypeLabel } from './getTechnologieTypeLabel';
import { optionalStringArray } from './optionalStringArray';
import { transformToOptionalEnumArray } from './transformToOptionalEnumArray';

export const commonParamsSchema = z.object({
  appelOffre: optionalStringArray,
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
  autorite: z.enum(autoritésCompétentes).optional(),
  statut: transformToOptionalEnumArray(z.enum(Lauréat.StatutLauréat.statuts)),
  PPA: z.stringbool().optional(),
  typeActionnariat: transformToOptionalEnumArray(z.enum(Candidature.TypeActionnariat.types)),
});

// à ajouter
// famille période

// à réfléchir
// statut

// statutRL: transformToOptionalEnumArray(
//   z.enum(Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.statuts),
// ),
// motifMainLevée: z
//   .enum(Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.motifs)
//   .optional(),
// statut: instructionSchema.shape.statut.optional(),
// periode: z.string().optional(),
// famille: z.string().optional(),
// notifie: z
//   .enum(['notifie', 'a-notifier'])
//   .transform((val) => (val === 'notifie' ? true : val === 'a-notifier' ? false : undefined))
//   .optional(),

type GetPageFilters<TKey extends string = string> = {
  [K in TKey]: ListFilterItem<K>;
};

type Props = z.infer<typeof commonParamsSchema>;

type GetPageFiltersReturn = GetPageFilters<keyof Props>;

export const getPageFilters = async (props: Props): Promise<GetPageFiltersReturn> => {
  const appelOffresRegroupés = await getAppelOffresParCycle();

  const appelOffresFiltrés = getAppelOffresFiltrés(appelOffresRegroupés, props.appelOffre);

  const appelOffresOptions = [
    ...AppelOffre.cycles,
    ...appelOffresRegroupés.total.map((ao) => ao.id),
  ];

  // const périodeFiltrée = appelOffresFiltrés?.periodes.find((p) => p.id === periode);

  // const périodeOptions =
  //   appelOffresOptions?.periodes.map((p) => ({ label: p.title, value: p.id })) ?? [];

  // const familleOptions =
  //   périodeFiltrée?.familles.map((f) => ({ label: f.title, value: f.id })) ?? [];

  return {
    appelOffre: {
      label: `Appel d'offres`,
      searchParamKey: 'appelOffre',
      options: appelOffresOptions.map((ao) => ({
        label: ao,
        value: ao,
      })),
      multiple: { search: true, selectAll: true },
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
    statut: {
      label: 'Statut du projet',
      searchParamKey: 'statut',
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
      options: getTypeActionnariatFilterOptions(
        getCycleDesAppelOffresFiltrés(appelOffresRegroupés, appelOffresFiltrés),
      ),
      multiple: true,
    },
  };
};

/**
 * Retourne le cycle commun à tous les appels d'offres filtrés,
 * ou undefined si aucun filtre ou si les appels d'offres appartiennent à plusieurs cycles
 */
const getCycleDesAppelOffresFiltrés = (
  appelOffresParCycle: AppelOffresParCycle,
  appelOffresFiltrés: string[],
): AppelOffre.Cycle | undefined => {
  if (appelOffresFiltrés.length === 0) {
    return undefined;
  }

  return AppelOffre.cycles.find((cycle) =>
    appelOffresFiltrés.every((appelOffre) =>
      appelOffresParCycle[cycle].some((ao) => ao.id === appelOffre),
    ),
  );
};
