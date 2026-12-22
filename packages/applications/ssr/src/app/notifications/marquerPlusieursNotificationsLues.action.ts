'use server';
import { mediator } from 'mediateur';
import * as zod from 'zod';

import type { Notification } from '@potentiel-domain/notifications';
import { getLogger } from '@potentiel-libraries/monitoring';

import { type FormAction, type FormState, formAction } from '@/utils/formAction';
import { withUtilisateur } from '@/utils/withUtilisateur';
import type { ArrayFormKeys } from '@/utils/zod/arrayFormKeys';

const schema = zod.object({
  notifications: zod.array(
    zod.object({
      domaine: zod.string().min(1),
      identifiantProjet: zod.string().min(1),
      date: zod.string().min(1),
    }),
  ),
});

export type MarquerPlusieursNotificationsLuesFormKeys = ArrayFormKeys<zod.infer<typeof schema>>;

const action: FormAction<FormState, typeof schema> = async (_, { notifications }) =>
  withUtilisateur(async (utilisateur) => {
    let success: number = 0;

    for (const { domaine, identifiantProjet, date } of notifications) {
      try {
        await mediator.send<Notification.MarquerNotificationLueUseCase>({
          type: 'Notification.UseCase.MarquerNotificationLue',
          data: {
            domaineValue: domaine,
            identifiantProjetValue: identifiantProjet,
            identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.email,
            dateValue: new Date(date).toISOString(),
          },
        });

        success++;
      } catch (error) {
        getLogger().error(error as Error, {
          domaine,
          identifiantProjet,
          date,
        });
      }
    }

    return {
      status: 'success',
      successMessage:
        success === 0
          ? ''
          : success === 1
            ? `${success} notification marquée comme lue`
            : `${success} notifications marquées comme lues`,
    };
  });

export const marquerPlusieursNotificationsLuesAction = formAction(action, schema);
