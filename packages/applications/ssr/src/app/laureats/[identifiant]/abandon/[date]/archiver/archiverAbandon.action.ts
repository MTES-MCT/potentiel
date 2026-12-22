'use server';

import { mediator } from 'mediateur';
import * as zod from 'zod';

import { Routes } from '@potentiel-applications/routes';
import type { Lauréat } from '@potentiel-domain/projet';

import { type FormAction, type FormState, formAction } from '@/utils/formAction';
import { withUtilisateur } from '@/utils/withUtilisateur';

const schema = zod.object({
  identifiantProjet: zod.string().min(1),
  demandéLe: zod.string().min(1),
});

const action: FormAction<FormState, typeof schema> = async (_, data) =>
  withUtilisateur(async (utilisateur) => {
    await mediator.send<Lauréat.Abandon.ArchiverAbandonUseCase>({
      type: 'Lauréat.Abandon.UseCase.ArchiverAbandon',
      data: {
        identifiantProjetValue: data.identifiantProjet,
        identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.formatter(),
        rôleUtilisateurValue: utilisateur.rôle.nom,
        dateArchivageValue: new Date().toISOString(),
      },
    });
    return {
      status: 'success',
      redirection: { url: Routes.Abandon.détail(data.identifiantProjet, data.demandéLe) },
    };
  });

export const archiverAbandonAction = formAction(action, schema);
