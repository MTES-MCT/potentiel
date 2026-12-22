'use server';

import { mediator } from 'mediateur';
import * as zod from 'zod';

import { Routes } from '@potentiel-applications/routes';
import type { Éliminé } from '@potentiel-domain/projet';

import { type FormAction, type FormState, formAction } from '@/utils/formAction';
import { withUtilisateur } from '@/utils/withUtilisateur';

const schema = zod.object({
  identifiantProjet: zod.string().min(1),
  demandéLe: zod.string().min(1),
});

const action: FormAction<FormState, typeof schema> = async (_, data) =>
  withUtilisateur(async (utilisateur) => {
    await mediator.send<Éliminé.Recours.ArchiverRecoursUseCase>({
      type: 'Éliminé.Recours.UseCase.ArchiverRecours',
      data: {
        identifiantProjetValue: data.identifiantProjet,
        identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.formatter(),
        dateArchivageValue: new Date().toISOString(),
      },
    });

    return {
      status: 'success',
      redirection: { url: Routes.Recours.détail(data.identifiantProjet, data.demandéLe) },
    };
  });

export const archiverRecoursAction = formAction(action, schema);
