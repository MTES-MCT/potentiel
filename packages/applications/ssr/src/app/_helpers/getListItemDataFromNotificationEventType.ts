import { match } from 'ts-pattern';

import { Routes } from '@potentiel-applications/routes';
import type { Notification } from '@potentiel-domain/notifications';

type EventType = Notification.Saga.SubscriptionEvent['type'];

export const getLabelFromNotificationEventType = (type: EventType) =>
  match(type)
    .with('ChangementActionnaireEnregistré-V1', () => 'Actionnaire')
    .with('ChangementPuissanceEnregistré-V1', () => 'Puissance')
    .with('ChangementReprésentantLégalEnregistré-V1', () => 'Représentant légal')
    .with('ChangementFournisseurEnregistré-V1', () => 'Fournisseur')
    .with('ChangementProducteurEnregistré-V1', () => 'Producteur')
    .with('ChangementNatureDeLExploitationEnregistré-V1', () => 'Nature de l’exploitation')
    .with('ChangementInstallateurEnregistré-V1', () => 'Installateur')
    .with('ChangementNomProjetEnregistré-V1', () => 'Nom du projet')
    .with('ChangementDispositifDeStockageEnregistré-V1', () => 'Dispositif de stockage')
    .exhaustive();

export const getTitleFromNotificationEventType = (type: EventType) =>
  match(type)
    .with('ChangementActionnaireEnregistré-V1', () => `Changement d'actionnaire(s) du projet`)
    .with('ChangementPuissanceEnregistré-V1', () => 'Changement de puissance du projet')
    .with(
      'ChangementReprésentantLégalEnregistré-V1',
      () => 'Changement de représentant légal du projet',
    )
    .with('ChangementFournisseurEnregistré-V1', () => 'Changement de fournisseur du projet')
    .with('ChangementProducteurEnregistré-V1', () => 'Changement de producteur du projet')
    .with(
      'ChangementNatureDeLExploitationEnregistré-V1',
      () => 'Changement de nature de l’exploitation du projet',
    )
    .with('ChangementInstallateurEnregistré-V1', () => `Changement d'installateur du projet`)
    .with('ChangementNomProjetEnregistré-V1', () => 'Changement de nom du projet')
    .with(
      'ChangementDispositifDeStockageEnregistré-V1',
      () => 'Changement de dispositif de stockage du projet',
    )
    .exhaustive();

export const getLinkFromNotificationEventType = (
  eventType: EventType,
  identifiantProjet: string,
  date: string,
): string => {
  return match(eventType)
    .with('ChangementActionnaireEnregistré-V1', () =>
      Routes.Actionnaire.changement.détails(identifiantProjet, date),
    )
    .with('ChangementDispositifDeStockageEnregistré-V1', () =>
      Routes.Installation.changement.dispositifDeStockage.détails(identifiantProjet, date),
    )
    .with('ChangementFournisseurEnregistré-V1', () =>
      Routes.Fournisseur.changement.détails(identifiantProjet, date),
    )
    .with('ChangementInstallateurEnregistré-V1', () =>
      Routes.Installation.changement.installateur.détails(identifiantProjet, date),
    )
    .with('ChangementNatureDeLExploitationEnregistré-V1', () =>
      Routes.NatureDeLExploitation.changement.détails(identifiantProjet, date),
    )
    .with('ChangementNomProjetEnregistré-V1', () =>
      Routes.Lauréat.changement.nomProjet.détails(identifiantProjet, date),
    )
    .with('ChangementProducteurEnregistré-V1', () =>
      Routes.Producteur.changement.détails(identifiantProjet, date),
    )
    .with('ChangementPuissanceEnregistré-V1', () =>
      Routes.Puissance.changement.détails(identifiantProjet, date),
    )
    .with('ChangementReprésentantLégalEnregistré-V1', () =>
      Routes.ReprésentantLégal.changement.détails(identifiantProjet, date),
    )
    .exhaustive();
};
