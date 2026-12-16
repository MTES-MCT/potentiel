import z from "zod";

import { AppelOffre } from "@potentiel-domain/appel-offre";
import { Candidature, Lauréat } from "@potentiel-domain/projet";

import type { ListFilterItem } from "@/components/molecules/ListFilters";
import { getTypeActionnariatFilterOptions } from "./filters/getTypeActionnariatFilterOptions";
import { getAppelOffresParCycle } from "./getAppelOffresParCycle";
import {
  autoritésCompétentes,
  getAutoritéCompétenteLabel,
} from "./getAutoritéCompétenteLabel";
import { getStatutLauréatLabel } from "./getStatutLauréatLabel";
import { getTechnologieTypeLabel } from "./getTechnologieTypeLabel";
import { optionalStringArray } from "./optionalStringArray";
import { transformToOptionalEnumArray } from "./transformToOptionalEnumArray";

export const commonParamsSchema = z.object({
  appelOffre: optionalStringArray,
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
  autorite: z.enum(autoritésCompétentes).optional(),
  statutProjet: transformToOptionalEnumArray(
    z.enum(Lauréat.StatutLauréat.statuts),
  ),
  PPA: z.stringbool().optional(),
  typeActionnariat: transformToOptionalEnumArray(
    z.enum(Candidature.TypeActionnariat.types),
  ),
});

type GetPageFilters<TKey extends string = string> = {
  [K in TKey]: ListFilterItem<K>;
};

type Props = z.infer<typeof commonParamsSchema>;

type GetPageFiltersReturn = GetPageFilters<keyof Props>;

export const getPageFilters = async (
  props: Props,
): Promise<GetPageFiltersReturn> => {
  const appelOffresRegroupés = await getAppelOffresParCycle();

  const appelOffresOptions = [
    ...AppelOffre.cycles,
    ...appelOffresRegroupés.total,
  ];

  return {
    appelOffre: {
      label: `Appel d'offres`,
      searchParamKey: "appelOffre",
      options: appelOffresOptions.map((ao) => ({
        label: ao,
        value: ao,
      })),
      multiple: { search: true, selectAll: true },
    },
    technologie: {
      label: "Technologie",
      searchParamKey: "technologie",
      options: AppelOffre.technologies.map((technologie) => ({
        label: getTechnologieTypeLabel(technologie),
        value: technologie,
      })),
      multiple: true,
    },
    autorite: {
      label: "Autorité compétente",
      searchParamKey: "autorite",
      options: autoritésCompétentes.map((autorité) => ({
        label: getAutoritéCompétenteLabel(autorité),
        value: autorité,
      })),
    },
    statutProjet: {
      label: "Statut du projet",
      searchParamKey: "statutProjet",
      options: Lauréat.StatutLauréat.statuts.map((value) => ({
        label: getStatutLauréatLabel(value),
        value,
      })),
      multiple: true,
    },
        statutCandidature: {
      label: "Statut du projet",
      searchParamKey: "statutProjet",
      options: Lauréat.StatutLauréat.statuts.map((value) => ({
        label: getStatutLauréatLabel(value),
        value,
      })),
      multiple: true,
    },
    PPA: {
      label: "PPA",
      searchParamKey: "PPA",
      options: [
        { label: "Oui", value: "true" },
        { label: "Non", value: "false" },
      ],
    },
    typeActionnariat: {
      label: "Type d'actionnariat",
      searchParamKey: "typeActionnariat",
      options: getTypeActionnariatFilterOptions(props.appelOffre),
      multiple: true,
    },
  };
};

export const getStatutDemandeFilter = <TStatut extends string>(
  statuts: ReadonlyArray<TStatut>,
): ListFilterItem<"statut"> => ({
  label: "Statut",
  searchParamKey: "statut",
  options: statuts
    .filter((s) => s !== "inconnu")
    .toSorted((a, b) => a.localeCompare(b))
    .map((statut) => {
      const label = statut.replaceAll("-", " ").toLocaleLowerCase();
      return {
        label: label.charAt(0).toLocaleUpperCase() + label.slice(1),
        value: statut,
      };
    }),
  multiple: true,
});

export const getMotifDemandeFilter = <TMotif extends string>(
  motifs: ReadonlyArray<TMotif>,
  getLabel: (motif: TMotif) => string,
): ListFilterItem<"motif"> => ({
  label: "Motif",
  searchParamKey: "motif",
  options: motifs.map((motif) => ({
    label: getLabel(motif),
    value: motif,
  })),
});
