import { z } from 'zod';

import { Candidature } from '@potentiel-domain/projet';
import { booleanSchema, optionalEnumForCorrection } from '@potentiel-libraries/schema';

import { identifiantProjetSchema } from './identifiantProjet.schema';
import { instructionSchema } from './instruction.schema';
import type { NestedKeysForSchema } from './nestedKeysForSchema';

export const doitRegenererAttestationSchema = booleanSchema.optional();

const candidatureNotifiéeSchema = Candidature.DépôtSchema.dépôtBaseSchema
  .pick({
    sociétéMère: true,
    nomReprésentantLégal: true,
    technologie: true,
    nomCandidat: true,
    prixReference: true,
    evaluationCarboneSimplifiée: true,
    emailContact: true,
    nomProjet: true,
    puissanceALaPointe: true,
    puissance: true,
    coefficientKChoisi: true,
    puissanceDeSite: true,
    installateur: true,
    dispositifDeStockage: true,
    natureDeLExploitation: true,
  })
  .extend({
    dateDAutorisation: Candidature.DépôtSchema.dateDAutorisationSchema,
    numéroDAutorisation: Candidature.DépôtSchema.numéroDAutorisationSchema,
    typeDAutorisation: Candidature.DépôtSchema.typeAutorisationSchema,
    actionnariat: optionalEnumForCorrection(z.enum(Candidature.TypeActionnariat.types)),
    noteTotale: instructionSchema.shape.noteTotale,
    volumeRéservé: instructionSchema.shape.volumeRéservé,
  })
  .extend(Candidature.DépôtSchema.dépôtBaseSchema.shape.localité.shape);

const partialCandidatureNotifiéeSchema = candidatureNotifiéeSchema.partial();

const lauréatSchema = Candidature.DépôtSchema.dépôtBaseSchema
  .pick({
    sociétéMère: true,
    nomReprésentantLégal: true,
    nomProjet: true,
    puissance: true,
    puissanceDeSite: true,
    evaluationCarboneSimplifiée: true,
    nomCandidat: true,
  })
  .extend(Candidature.DépôtSchema.dépôtBaseSchema.shape.localité.shape);

const partialLauréatSchema = lauréatSchema.partial();

export const modifierLauréatEtCandidatureSchéma = z
  .object({
    identifiantProjet: identifiantProjetSchema,
    candidature: partialCandidatureNotifiéeSchema.optional(),
    laureat: partialLauréatSchema.optional(),
    doitRegenererAttestation: doitRegenererAttestationSchema,
  })
  // sera utilisé comme une erreur global dans FormFeedback
  .refine((value) => value.laureat || value.candidature, {
    message: 'Le formulaire ne contient pas de modification',
  })
  .refine((value) => !value.candidature || value.doitRegenererAttestation !== undefined, {
    path: ['doitRegenererAttestation'],
    message:
      "Vous devez choisir de régénérer ou pas l'attestation lorsque la candidature est corrigée",
  })
  .refine(
    (value) =>
      (value.candidature && value.doitRegenererAttestation !== undefined) ||
      (!value.candidature && value.doitRegenererAttestation !== true),
    {
      path: ['doitRegenererAttestation'],
      message: "Vous pouvez régénérer l'attestation uniquement lorsque la candidature est corrigée",
    },
  );

export type ModifierCandidatureNotifiéeFormEntries = z.infer<typeof candidatureNotifiéeSchema>;
export type PartialModifierCandidatureNotifiéeFormEntries = z.infer<
  typeof partialCandidatureNotifiéeSchema
>;
export type ModifierLauréatValueFormEntries = z.infer<typeof lauréatSchema>;

export type PartialModifierLauréatValueFormEntries = z.infer<typeof partialLauréatSchema>;
export type ModifierLauréatKeys = keyof ModifierLauréatValueFormEntries;

export type ModifierLauréatEtCandidatureNotifiéeFormEntries = NestedKeysForSchema<
  z.infer<typeof modifierLauréatEtCandidatureSchéma>
>;
