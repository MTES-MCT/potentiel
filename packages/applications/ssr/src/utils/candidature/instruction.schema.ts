import { z } from 'zod';

import { Candidature } from '@potentiel-domain/projet';
import {
  conditionalRequiredError,
  optionalNumberSchema,
  optionalStringSchema,
  ouiNonSchema,
} from '@potentiel-libraries/schema';

export type InstructionSchemaShape = z.infer<typeof instructionSchema>;

export const instructionSchema = z
  .object({
    statut: z.enum(Candidature.StatutCandidature.statuts),
    motifÉlimination: optionalStringSchema,
    noteTotale: optionalNumberSchema,
    volumeRéservé: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.union([z.boolean(), ouiNonSchema]).optional(),
    ),
  })
  .superRefine((obj, ctx) => {
    const actualStatut = obj.statut;
    if (actualStatut === 'éliminé' && !obj.motifÉlimination) {
      ctx.addIssue(conditionalRequiredError('motifÉlimination', 'statut', actualStatut));
    }
    if (actualStatut === 'classé' && obj.motifÉlimination) {
      ctx.addIssue({
        code: 'custom',
        path: ['motifÉlimination'],
        message:
          '"motifÉlimination" ne devrait pas être renseigné lorsque "statut" a la valeur "classé"',
      });
    }
  });
