import { DateTime, Email } from '@potentiel-domain/common';
import type { Notification } from '@potentiel-domain/notifications';

import type { PotentielWorld } from '../potentiel.world.js';

type Domaine = Notification.NotificationEntity['domaine'];

type MapToExpectedProps = {
  identifiantUtilisateur: string;
  exemple: Record<string, string>;
};

export class NotificationWorld {
  constructor(public readonly potentielWorld: PotentielWorld) {}

  mapToExpected({
    identifiantUtilisateur,
    exemple,
  }: MapToExpectedProps): Notification.ListerNotificationsItemReadModel {
    return {
      identifiantUtilisateur: Email.convertirEnValueType(identifiantUtilisateur),
      identifiantProjet: this.potentielWorld.lauréatWorld.identifiantProjet,
      typeNotification: 'information-enregistrée',
      domaine: exemple.domaine as Domaine,
      date: DateTime.convertirEnValueType(new Date(exemple.date)),
      nomProjet: this.potentielWorld.candidatureWorld.importerCandidature.dépôtValue.nomProjet,
    };
  }
}
