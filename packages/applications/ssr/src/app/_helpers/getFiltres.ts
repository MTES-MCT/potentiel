import z from "zod";

import { AppelOffre } from "@potentiel-domain/appel-offre";
import { Lauréat } from "@potentiel-domain/projet";

import type { ReprésentantLégalSearchParams } from "../laureats/changements/representant-legal/page";
import { getAppelOffresFiltrés } from "./getAppelOffresFiltrés";
import { getAppelOffresParCycle } from "./getAppelOffresParCycle";
import { optionalStringArray } from "./optionalStringArray";
import { transformToOptionalEnumArray } from "./transformToOptionalEnumArray";

type CommonSearch = ReprésentantLégalSearchParams

type Props = Record<CommonSearch , string>

const paramsSchema = z.object({
  page: z.coerce.number().int().optional().default(1),
  nomProjet: z.string().optional(),
  appelOffre: optionalStringArray,
  statut: transformToOptionalEnumArray(
    z.enum(Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.statuts),
  ),
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
});

export const getFiltres = async (props: Props) => {
  props.appelOffre

        const appelOffresRegroupés = await getAppelOffresParCycle();
  
        const appelOffresFiltrés = getAppelOffresFiltrés(appelOffresRegroupés, props.appelOffre);
  
        const appelOffresOptions = [...AppelOffre.cycles, ...appelOffresRegroupés.total];

  return {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffresOptions.map((appelOffre) => (
            label: appelOffre,
            value: appelOffre,)),
          multiple: search: true, selectAll: true ,,
  }
}

const commonParamsSchema = z.object({
  page: z.coerce.number().int().optional().default(1),
  nomProjet: z.string().optional(),
  appelOffre: optionalStringArray,
  statut: transformToOptionalEnumArray(
    z.enum(Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.statuts),
  ),
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
});