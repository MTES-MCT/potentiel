'use server';

import { mediator } from 'mediateur';
import * as zod from 'zod';

import { Routes } from '@potentiel-applications/routes';
import type { Lauréat } from '@potentiel-domain/projet';
import { SchemaBase } from '@potentiel-libraries/schema';

import { type FormAction, type FormState, formAction } from '@/utils/formAction';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { manyDocuments } from '@/utils/zod/document/manyDocuments';

const { optionalStrictlyPositiveNumberSchema } = SchemaBase;

const schema = zod
  .object({
    identifiantProjet: zod.string().min(1),
    installationAvecDispositifDeStockage: zod.stringbool(),
    capaciteDuDispositifDeStockageEnKWh: optionalStrictlyPositiveNumberSchema,
    puissanceDuDispositifDeStockageEnKW: optionalStrictlyPositiveNumberSchema,
    raison: zod.string().min(1),
    piecesJustificatives: manyDocuments({
      acceptedFileTypes: ['application/pdf'],
      optional: true,
    }),
  })
  .refine(
    (val) =>
      (val.installationAvecDispositifDeStockage &&
        val.capaciteDuDispositifDeStockageEnKWh !== undefined &&
        val.puissanceDuDispositifDeStockageEnKW !== undefined) ||
      !val.installationAvecDispositifDeStockage,
    'La capacité et la puissance du dispositif de stockage sont requises',
  );

export type ModifierDispositifDeStockageFormKeys = keyof zod.infer<typeof schema>;

const action: FormAction<FormState, typeof schema> = async (
  _,
  {
    identifiantProjet,
    installationAvecDispositifDeStockage,
    capaciteDuDispositifDeStockageEnKWh,
    puissanceDuDispositifDeStockageEnKW,
    raison,
    piecesJustificatives,
  },
) =>
  withUtilisateur(async (utilisateur) => {
    await mediator.send<Lauréat.Installation.ModifierDispositifDeStockageUseCase>({
      type: 'Lauréat.Installation.UseCase.ModifierDispositifDeStockage',
      data: {
        identifiantProjetValue: identifiantProjet,
        modifiéParValue: utilisateur.identifiantUtilisateur.formatter(),
        modifiéLeValue: new Date().toISOString(),
        dispositifDeStockageValue: {
          installationAvecDispositifDeStockage,
          capacitéDuDispositifDeStockageEnKWh: capaciteDuDispositifDeStockageEnKWh,
          puissanceDuDispositifDeStockageEnKW,
        },
        raisonValue: raison,
        pièceJustificativeValue: piecesJustificatives,
      },
    });

    return {
      status: 'success',
      redirection: {
        url: Routes.Lauréat.détails.installation(identifiantProjet),
        message: 'Le changement de dispositif de stockage a été pris en compte',
      },
    };
  });

export const modifierDispositifDeStockageAction = formAction(action, schema);
