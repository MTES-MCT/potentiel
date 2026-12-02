import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet, type Lauréat } from '@potentiel-domain/projet';
import type { ListerUtilisateursQuery } from '@potentiel-domain/utilisateur';
import { Option } from '@potentiel-libraries/monads';

import type { AjouterNotificationCommand } from '../ajouter/ajouterNotification.command.js';

export type SubscriptionEvent =
  Lauréat.ReprésentantLégal.ChangementReprésentantLégalEnregistréEvent;

export type Execute = Message<'System.Notification.Saga.Execute', SubscriptionEvent>;

const notificationAjoutéeHandler = async ({
  payload: { identifiantProjet, enregistréLe },
}: SubscriptionEvent) => {
  const projet = await mediator.send<Lauréat.ConsulterLauréatQuery>({
    type: 'Lauréat.Query.ConsulterLauréat',
    data: {
      identifiantProjet,
    },
  });

  if (Option.isNone(projet)) {
    throw new Error('Projet non trouvé');
  }

  const dreals = await mediator.send<ListerUtilisateursQuery>({
    type: 'Utilisateur.Query.ListerUtilisateurs',
    data: {
      actif: true,
      roles: ['dreal'],
      région: projet.localité.région,
    },
  });

  if (!dreals.items.length) {
    return;
  }

  for (const dreal of dreals.items) {
    await mediator.send<AjouterNotificationCommand>({
      type: 'Notification.Command.Ajouter',
      data: {
        domaine: 'représentantLégal',
        identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
        identifiantUtilisateur: Email.convertirEnValueType(dreal.email),
        date: DateTime.convertirEnValueType(enregistréLe),
      },
    });
  }
};

export const register = () => {
  const handler: MessageHandler<Execute> = async (event) => {
    await match(event)
      .with({ type: 'ChangementReprésentantLégalEnregistré-V1' }, notificationAjoutéeHandler)
      .exhaustive();
  };
  mediator.register('System.Notification.Saga.Execute', handler);
};
