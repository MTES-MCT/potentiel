'use server';
import { mediator } from 'mediateur';
import * as zod from 'zod';

import { Routes } from '@potentiel-applications/routes';
import type { Notification } from '@potentiel-domain/notifications';

import { type FormAction, type FormState, formAction } from '@/utils/formAction';
import { withUtilisateur } from '@/utils/withUtilisateur';

const schema = zod.object({
  domaine: zod.string().min(1),
  identifiantProjet: zod.string().min(1),
  date: zod.string().min(1),
  redirectUrl: zod.string().min(1).optional(),
});

export type MarquerLuFormKeys = keyof zod.infer<typeof schema>;

const action: FormAction<FormState, typeof schema> = async (
  _,
  { identifiantProjet, domaine, date, redirectUrl },
) =>
  withUtilisateur(async (utilisateur) => {
    const url = redirectUrl ? redirectUrl : Routes.Notification.lister;

    await mediator.send<Notification.MarquerLueUseCase>({
      type: 'Notification.UseCase.MarquerLue',
      data: {
        domaineValue: domaine,
        identifiantProjetValue: identifiantProjet,
        identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.email,
        dateValue: new Date(date).toISOString(),
      },
    });

    return {
      status: 'success',
      hideSuccessMessage: true,
      redirection: {
        url,
      },
    };
  });

export const marquerNotificationLueAction = formAction(action, schema);
