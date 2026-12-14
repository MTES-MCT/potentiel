'use server';
import { mediator } from 'mediateur';
import * as zod from 'zod';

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
    await mediator.send<Notification.MarquerLuUseCase>({
      type: 'Notification.UseCase.MarquerLu',
      data: {
        domaineValue: domaine,
        identifiantProjetValue: identifiantProjet,
        identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.email,
        dateValue: new Date(date).toISOString(),
      },
    });

    return {
      status: 'success',
      ...(redirectUrl && {
        redirection: {
          url: redirectUrl,
        },
      }),
    };
  });

export const marquerNotificationLueAction = formAction(action, schema);
