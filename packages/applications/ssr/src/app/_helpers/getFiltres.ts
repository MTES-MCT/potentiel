import z from 'zod';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import { Candidature, Lauréat } from '@potentiel-domain/projet';

import { getMotifMainlevéeLabel } from '../laureats/[identifiant]/(details)/garanties-financieres/_helpers/getMotifMainlevéeLabel';
import { getStatutMainlevéeLabel } from '../laureats/[identifiant]/(details)/garanties-financieres/_helpers/statutMainlevéeLabels';
import { getAppelOffresFiltrés } from './getAppelOffresFiltrés';
import { getAppelOffresParCycle } from './getAppelOffresParCycle';
import { getTechnologieTypeLabel } from './getTechnologieTypeLabel';
import { optionalStringArray } from './optionalStringArray';
import { transformToOptionalEnumArray } from './transformToOptionalEnumArray';

const commonParamsSchema = z.object({
  page: z.coerce.number().int().optional().default(1),
  nomProjet: z.string().optional(),
  appelOffre: optionalStringArray,
  statut: transformToOptionalEnumArray(
    z.enum(Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.statuts),
  ),
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
  motifMainLevée: z
    .enum(Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.motifs)
    .optional(),
  search: z.string().optional(),
  // statut: instructionSchema.shape.statut.optional(),
  periode: z.string().optional(),
  famille: z.string().optional(),
  notifie: z
    .enum(['notifie', 'a-notifier'])
    .transform((val) => (val === 'notifie' ? true : val === 'a-notifier' ? false : undefined))
    .optional(),
  typeActionnariat: transformToOptionalEnumArray(z.enum(Candidature.TypeActionnariat.types)),
});

type Props = z.infer<typeof commonParamsSchema>;

export const getFiltres = async (props: Props) => {
  const appelOffresRegroupés = await getAppelOffresParCycle();

  const appelOffresFiltrés = getAppelOffresFiltrés(appelOffresRegroupés, props.appelOffre);

  const appelOffresOptions = [...AppelOffre.cycles, ...appelOffresRegroupés.total];

  return [
    {
      appelOffre: {
        label: `Appel d'offres`,
        searchParamKey: 'appelOffre',
        options: appelOffresOptions.map((ao) => ({
          label: ao,
          value: ao,
        })),
        multiple: { search: true, selectAll: true },
      },
    },
    {
      technologie: {
        label: 'Technologie',
        searchParamKey: 'technologie',
        options: AppelOffre.technologies.map((technologie) => ({
          label: getTechnologieTypeLabel(technologie),
          value: technologie,
        })),
        multiple: true,
      },
    },
    {
      motifMainLevée: {
        label: 'Motif de mainlevée',
        searchParamKey: 'motif',
        options: Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.motifs.map(
          (motif) => ({
            // viovio a mettre ailleurs
            label: getMotifMainlevéeLabel(motif),
            value: motif,
          }),
        ),
      },
    },
    // statut un peu chiant, à voir ce qu'on peut faire
    {
      label: 'Statut de mainlevée',
      searchParamKey: 'statut',
      multiple: true,
      options: Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.statuts
        .toSorted((a, b) => a.localeCompare(b))
        .map((statut) => ({
          label: getStatutMainlevéeLabel(statut),
          value: statut,
        })),
    },
  ];
};
