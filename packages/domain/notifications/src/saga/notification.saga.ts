import { mediator, type Message, type MessageHandler } from 'mediateur';
import { match, P } from 'ts-pattern';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet, type Lauréat } from '@potentiel-domain/projet';
import type { ListerUtilisateursQuery } from '@potentiel-domain/utilisateur';
import type { Event } from '@potentiel-infrastructure/pg-event-sourcing';
import { Option } from '@potentiel-libraries/monads';

import type { AjouterNotificationCommand } from '../ajouter/ajouterNotification.command.js';

export type SubscriptionEvent =
  | Lauréat.ReprésentantLégal.ChangementReprésentantLégalEnregistréEvent
  | Lauréat.Actionnaire.ChangementActionnaireEnregistréEvent
  | Lauréat.Puissance.ChangementPuissanceEnregistréEvent
  | Lauréat.Fournisseur.ChangementFournisseurEnregistréEvent
  | Lauréat.Producteur.ChangementProducteurEnregistréEvent
  | Lauréat.NatureDeLExploitation.ChangementNatureDeLExploitationEnregistréEvent
  | Lauréat.ChangementNomProjetEnregistréEvent
  | Lauréat.Installation.ChangementDispositifDeStockageEnregistréEvent
  | Lauréat.Installation.ChangementInstallateurEnregistréEvent;

export type Execute = Message<'System.Notification.Saga.Execute', SubscriptionEvent>;

const notificationAjoutéeHandler = async ({
  type,
  stream_id,
  payload: { identifiantProjet, enregistréLe },
}: SubscriptionEvent & Event) => {
  const isEnabled = process.env.FEATURES?.includes('notifications');

  if (!isEnabled) {
    return;
  }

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

  const domaine = stream_id.split('|')[0];

  for (const dreal of dreals.items) {
    await mediator.send<AjouterNotificationCommand>({
      type: 'Notification.Command.Ajouter',
      data: {
        domaine,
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
      .with(
        {
          type: P.union(
            'ChangementReprésentantLégalEnregistré-V1',
            'ChangementActionnaireEnregistré-V1',
            'ChangementPuissanceEnregistré-V1',
            'ChangementFournisseurEnregistré-V1',
            'ChangementProducteurEnregistré-V1',
            'ChangementNatureDeLExploitationEnregistré-V1',
            'ChangementNomProjetEnregistré-V1',
            'ChangementDispositifDeStockageEnregistré-V1',
            'ChangementInstallateurEnregistré-V1',
          ),
        },
        notificationAjoutéeHandler,
      )
      .exhaustive();
  };
  mediator.register('System.Notification.Saga.Execute', handler);
};

// catégorie
// type à créer
// domaine

export const eventTypeToDomaineMapper = {
  'ChangementReprésentantLégalEnregistré-V1': 'représentant-légal',
  'ChangementActionnaireEnregistré-V1': 'actionnaire',
  'ChangementPuissanceEnregistré-V1': 'puissance',
  'ChangementFournisseurEnregistré-V1': 'fournisseur',
  'ChangementProducteurEnregistré-V1': 'producteur',
  'ChangementNatureDeLExploitationEnregistré-V1': 'nature-de-l-exploitation',
  'ChangementNomProjetEnregistré-V1': 'nom-projet',
  'ChangementDispositifDeStockageEnregistré-V1': 'dispositif-de-stockage',
  'ChangementInstallateurEnregistré-V1': 'installateur',
} as const satisfies Record<SubscriptionEvent['type'], string>;

export const notificationsDomaines = Object.values(eventTypeToDomaineMapper);
