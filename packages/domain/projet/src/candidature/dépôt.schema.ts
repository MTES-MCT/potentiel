import { z } from 'zod';

import { DateTime } from '@potentiel-domain/common';
import { récupérerDépartementRégionParCodePostal } from '@potentiel-domain/inmemory-referential';
import {
  booleanSchema,
  optionalDateSchema,
  optionalEnum,
  optionalPercentageSchema,
  optionalStrictlyPositiveNumberSchema,
  optionalStringSchema,
  optionalStringWithDefaultValueSchema,
  requiredStringSchema,
  strictlyPositiveNumberSchema,
  stringToArray,
} from '@potentiel-libraries/schema';

import type { Lauréat } from '../index.js';
import { types as typesHistoriqueAbandon } from './historiqueAbandon.valueType.js';
import { types as typesActionnariat } from './typeActionnariat.valueType.js';
import { types as typesAutorisation } from './typeAutorisation.valueType.js';
import { types as typesDeNatureDeLExploitation } from './typeDeNatureDeLExploitation.valueType.js';
import { typesFournisseur } from './typeFournisseur.valueType.js';
import { types as typesGarantiesFinancières } from './typeGarantiesFinancières.valueType.js';
import { types as typesTechnologie } from './typeTechnologie.valueType.js';
import { typologies } from './typologieInstallation.valueType.js';

export const dateDAutorisationSchema = optionalDateSchema;
export const numéroDAutorisationSchema = optionalStringSchema;
export const typeAutorisationSchema = optionalEnum(z.enum(typesAutorisation));

const localitéSchema = z.object({
  adresse1: requiredStringSchema,
  adresse2: optionalStringSchema.transform((val) => val ?? ''),
  // On accepte de multiples code postaux séparés par /
  codePostal: requiredStringSchema
    .transform((val) => stringToArray(val, '/').map((val) => val.padStart(5, '0')))
    .refine((val) => val.length > 0, 'Le code postal est requis')
    .refine(
      (val) => !val || val.every(récupérerDépartementRégionParCodePostal),
      'Le code postal ne correspond à aucune région / département',
    )
    .transform((val) => val.join(' / ')),
  commune: requiredStringSchema.transform((val) => stringToArray(val, '/').join(' / ')),
  département: requiredStringSchema,
  région: requiredStringSchema,
});

export const coordonnéesSchema = z.object({
  latitude: z
    .number()
    .min(-90, 'La latitude doit être comprise entre -90 et 90')
    .max(90, 'La latitude doit être comprise entre -90 et 90'),
  longitude: z
    .number()
    .min(-180, 'La longitude doit être comprise entre -180 et 180')
    .max(180, 'La longitude doit être comprise entre -180 et 180'),
});

const dispositifDeStockageSchema = z
  .object({
    installationAvecDispositifDeStockage: booleanSchema,
    capacitéDuDispositifDeStockageEnKWh: optionalStrictlyPositiveNumberSchema,
    puissanceDuDispositifDeStockageEnKW: optionalStrictlyPositiveNumberSchema,
  })
  .superRefine((data, ctx) => {
    if (
      data.installationAvecDispositifDeStockage &&
      (!data.installationAvecDispositifDeStockage || !data.puissanceDuDispositifDeStockageEnKW)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `capacité et puissance du dispositif de stockage sont requis lorsque l'installation est avec dispositif de stockage`,
        path: ['capacitéDuDispositifDeStockageEnKWh', 'puissanceDuDispositifDeStockageEnKW'],
      });
    }
    if (
      !data.installationAvecDispositifDeStockage &&
      (data.installationAvecDispositifDeStockage || data.puissanceDuDispositifDeStockageEnKW)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `capacité et puissance du dispositif de stockage doivent rester vides lorsque l'installation est sans dispositif de stockage`,
        path: ['capacitéDuDispositifDeStockageEnKWh', 'puissanceDuDispositifDeStockageEnKW'],
      });
    }
  })
  .optional();

const natureDeLExploitationOptionalSchema = z
  .object({
    typeNatureDeLExploitation: z.enum(typesDeNatureDeLExploitation),
    tauxPrévisionnelACI: optionalPercentageSchema,
    tauxPrévisionnelACC: optionalPercentageSchema,
  })
  .superRefine((data, ctx) => {
    if (
      data.typeNatureDeLExploitation === 'autoconsommation-individuelle' &&
      data.tauxPrévisionnelACI === undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `Le taux prévisionnel ACI est requis lorsque la nature de l'exploitation est de type "autoconsommation individuelle" (vente avec injection du surplus)`,
        path: ['tauxPrévisionnelACI'],
      });
    }

    if (
      data.typeNatureDeLExploitation === 'autoconsommation-individuelle' &&
      data.tauxPrévisionnelACC !== undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `Le taux prévisionnel ACC doit être vide lorsque la nature de l'exploitation est de type "autoconsommation individuelle" (vente avec injection du surplus)`,
        path: ['tauxPrévisionnelACC'],
      });
    }

    if (
      data.typeNatureDeLExploitation === 'autoconsommation-collective' &&
      data.tauxPrévisionnelACC === undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `Le taux prévisionnel ACC est requis lorsque la nature de l'exploitation est de type "autoconsommation collective"`,
        path: ['tauxPrévisionnelACC'],
      });
    }

    if (
      data.typeNatureDeLExploitation === 'autoconsommation-collective' &&
      data.tauxPrévisionnelACI !== undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `Le taux prévisionnel ACI doit être vide lorsque la nature de l'exploitation est de type "autoconsommation collective"`,
        path: ['tauxPrévisionnelACI'],
      });
    }

    if (
      data.typeNatureDeLExploitation === 'autoconsommation-individuelle-et-collective' &&
      (data.tauxPrévisionnelACC === undefined || data.tauxPrévisionnelACI === undefined)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `Les taux prévisionnels ACI et ACC sont requis lorsque la nature de l'exploitation est de type "autoconsommation individuelle et collective"`,
        path: ['tauxPrévisionnelACI', 'tauxPrévisionnelACC'],
      });
    }

    if (
      data.typeNatureDeLExploitation === 'vente-avec-injection-en-totalité' &&
      (data.tauxPrévisionnelACI !== undefined || data.tauxPrévisionnelACC !== undefined)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `Les taux prévisionnels ACI et ACC doivent être vides lorsque l'exploitation est de type "vente avec injection en totalité"`,
        path: ['tauxPrévisionnelACI', 'tauxPrévisionnelACC'],
      });
    }
  })
  .optional();

const autorisationSchema = z
  .object({
    date: dateDAutorisationSchema,
    numéro: numéroDAutorisationSchema,
    type: typeAutorisationSchema,
  })
  .optional()
  .refine(
    (val) => (val?.date && val?.numéro && val?.type) || (!val?.date && !val?.numéro && !val?.type),
    {
      message: `Le type, la date et le numéro de l'autorisation doivent être tous les trois renseignés.`,
    },
  )
  .transform((val) =>
    val?.date && val?.numéro && val?.type
      ? {
          date: val.date,
          numéro: val.numéro,
          type: val.type,
        }
      : undefined,
  );

export const siretSchema = optionalStringSchema
  .transform((value) => value?.replace(/ /g, ''))
  .refine((val) => !val || val.length === 14, {
    message: `Le numéro SIRET doit être composé de 14 chiffres`,
  });

export const requiredSiretSchema = requiredStringSchema
  .transform((value) => value.replace(/ /g, ''))
  .refine((val) => val.length === 14, {
    message: `Le numéro SIRET doit être composé de 14 chiffres`,
  });

export const sirenSchema = optionalStringSchema
  .transform((value) => value?.replace(/ /g, ''))
  .refine((val) => !val || val.length === 9, {
    message: `Le numéro SIREN doit être composé de 9 chiffres`,
  });

const numéroIdentificationSchema = z
  .object({
    siren: sirenSchema,
    siret: siretSchema,
  })
  .optional()
  .transform((val): Lauréat.Producteur.NuméroIdentification.RawType | undefined =>
    val?.siret
      ? {
          siret: val.siret,
        }
      : val?.siren
        ? {
            siren: val.siren,
          }
        : undefined,
  );

export const référenceRaccordementSchema = z.string().min(1);

export const dépôtBaseSchema = z.object({
  nomProjet: requiredStringSchema,
  sociétéMère: optionalStringWithDefaultValueSchema,
  nomCandidat: requiredStringSchema,
  puissance: strictlyPositiveNumberSchema,
  prixReference: strictlyPositiveNumberSchema,
  nomReprésentantLégal: requiredStringSchema,
  emailContact: requiredStringSchema.pipe(z.email()),
  puissanceALaPointe: booleanSchema.optional().default(false),
  evaluationCarboneSimplifiée: strictlyPositiveNumberSchema,
  actionnariat: optionalEnum(z.enum(typesActionnariat)),
  technologie: z.enum(typesTechnologie),
  typeGarantiesFinancières: optionalEnum(z.enum(typesGarantiesFinancières)),
  dateÉchéanceGf: optionalDateSchema,
  dateConstitutionGf: optionalDateSchema,
  coefficientKChoisi: booleanSchema.optional(),
  historiqueAbandon: z.enum(typesHistoriqueAbandon),
  obligationDeSolarisation: booleanSchema.optional(),
  puissanceDeSite: optionalStrictlyPositiveNumberSchema,
  autorisation: autorisationSchema,
  installateur: optionalStringSchema,
  territoireProjet: optionalStringSchema,
  localité: localitéSchema,
  coordonnées: coordonnéesSchema.optional(),
  typologieInstallation: z.array(
    z.object({
      typologie: z.enum(typologies),
      détails: z.string().optional(),
    }),
  ),
  dispositifDeStockage: dispositifDeStockageSchema,
  natureDeLExploitation: natureDeLExploitationOptionalSchema,
  puissanceDuProjetInitial: optionalStrictlyPositiveNumberSchema,
  numéroIdentification: numéroIdentificationSchema,
  raccordements: z
    .array(
      z.object({
        référence: référenceRaccordementSchema,
        dateQualification: z
          .string()
          .transform((val) => DateTime.convertirEnValueType(new Date(val)).formatter()),
      }),
    )
    .optional(),
  fournisseurs: z
    .array(
      z.object({
        typeFournisseur: z.enum(typesFournisseur),
        nomDuFabricant: z.string(),
        lieuDeFabrication: z.string(),
      }),
    )
    .optional(),
});

type GfSchemaOutput = Pick<
  z.output<typeof dépôtBaseSchema>,
  'typeGarantiesFinancières' | 'dateÉchéanceGf'
>;
export const garantiesFinancièresRefinement = (
  data: GfSchemaOutput,
  ctx: z.RefinementCtx<GfSchemaOutput>,
) => {
  const typeGF = data.typeGarantiesFinancières;
  if (typeGF === 'avec-date-échéance' && !data.dateÉchéanceGf) {
    ctx.addIssue({
      code: 'custom',
      message: `La date d'échéance des garanties financières est requise lorsque le type est "avec date d'échéance"`,
      path: ['dateÉchéanceGf'],
    });
  }

  if (typeGF !== 'avec-date-échéance' && data.dateÉchéanceGf) {
    ctx.addIssue({
      code: 'custom',
      message: `La date d'échéance des garanties financières ne doit pas être complétée lorsque le type n'est pas "avec date d'échéance"`,
      path: ['dateÉchéanceGf'],
    });
  }
};

export const dépôtSchema = dépôtBaseSchema
  // Garanties financières et date d'échéance
  .superRefine(garantiesFinancièresRefinement);
