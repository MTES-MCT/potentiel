'use server';
import { mediator } from 'mediateur';
import * as zod from 'zod';

import { Routes } from '@potentiel-applications/routes';
import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { Notification } from '@potentiel-domain/notifications';

import { type FormAction, type FormState, formAction } from '@/utils/formAction';
import { withUtilisateur } from '@/utils/withUtilisateur';

const schema = zod.object({
  domaine: zod.string().min(1),
  identifiantProjet: zod.string().min(1),
  dateNotification: zod.string().min(1),
});

export type SupprimerNotificationFormKeys = keyof zod.infer<typeof schema>;

const action: FormAction<FormState, typeof schema> = async (
  _,
  { identifiantProjet, domaine, dateNotification },
) =>
  withUtilisateur(async (utilisateur) => {
    await mediator.send<Notification.SupprimerNotificationUseCase>({
      type: 'Notification.UseCase.Supprimer',
      data: {
        domaineValue: domaine as AppelOffre.DomainesAvecInformationEnregistrée,
        identifiantProjetValue: identifiantProjet,
        identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.email,
        dateValue: new Date(dateNotification).toISOString(),
      },
    });

    return {
      status: 'success',
      redirection: {
        url: Routes.Notification.lister,
      },
    };
  });

export const supprimerNotificationAction = formAction(action, schema);
