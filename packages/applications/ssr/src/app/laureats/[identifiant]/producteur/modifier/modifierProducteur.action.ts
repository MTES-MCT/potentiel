'use server';

import { mediator } from 'mediateur';
import * as zod from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { Candidature, type Lauréat } from '@potentiel-domain/projet';

import { type FormAction, type FormState, formAction } from '@/utils/formAction';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { manyDocuments } from '@/utils/zod/document/manyDocuments';

const { dépôtSchema, siretSchema } = Candidature.DépôtSchema;

const schema = zod.object({
  identifiantProjet: zod.string().min(1),
  producteur: dépôtSchema.shape.nomCandidat,
  siret: siretSchema,
  raison: zod.string().min(1),
  piecesJustificatives: manyDocuments({
    acceptedFileTypes: ['application/pdf'],
    optional: true,
  }),
});

export type ModifierProducteurFormKeys = keyof zod.infer<typeof schema>;

const action: FormAction<FormState, typeof schema> = async (
  _,
  { identifiantProjet, producteur, raison, piecesJustificatives, siret },
) =>
  withUtilisateur(async (utilisateur) => {
    await mediator.send<Lauréat.Producteur.ModifierProducteurUseCase>({
      type: 'Lauréat.Producteur.UseCase.ModifierProducteur',
      data: {
        identifiantProjetValue: identifiantProjet,
        identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.formatter(),
        dateModificationValue: new Date().toISOString(),
        producteurValue: producteur,
        raisonValue: raison,
        pièceJustificativeValue: piecesJustificatives,
        numéroIdentificationValue: siret
          ? {
              siret,
            }
          : undefined,
      },
    });

    return {
      status: 'success',
      redirection: {
        url: Routes.Lauréat.détails.informationGénérales(identifiantProjet),
        message: 'Le changement de producteur a été pris en compte',
      },
    };
  });

export const modifierProducteurAction = formAction(action, schema);
