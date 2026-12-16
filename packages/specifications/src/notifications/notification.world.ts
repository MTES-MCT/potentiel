import { DateTime, Email } from '@potentiel-domain/common';
import type { Notification } from '@potentiel-domain/notifications';

import type { PotentielWorld } from '../potentiel.world.js';

type Domaine = Notification.NotificationEntity['domaine'];

type MapToExpectedProps = {
  identifiantUtilisateur: string;
  data: { domaine: string; date: string; estLue?: true };
};

export class NotificationWorld {
  constructor(public readonly potentielWorld: PotentielWorld) {}

  mapToExpected({
    identifiantUtilisateur,
    data,
  }: MapToExpectedProps): Notification.ListerNotificationsItemReadModel {
    return {
      identifiantUtilisateur: Email.convertirEnValueType(identifiantUtilisateur),
      identifiantProjet: this.potentielWorld.lauréatWorld.identifiantProjet,
      typeNotification: 'information-enregistrée',
      domaine: mapDomaineLabelToDomaine[data.domaine] || '',
      date: DateTime.convertirEnValueType(new Date(data.date)),
      nomProjet: this.potentielWorld.lauréatWorld.enregistrerChangementNomProjetFixture.aÉtéCréé
        ? this.potentielWorld.lauréatWorld.enregistrerChangementNomProjetFixture.nomProjet
        : this.potentielWorld.candidatureWorld.importerCandidature.dépôtValue.nomProjet,
      estLue: data.estLue,
    };
  }
}

const mapDomaineLabelToDomaine: Record<string, Domaine> = {
  'changement de puissance': 'puissance',
  'changement du nom du projet': 'nom-projet',
  "changement d'actionnaire": 'actionnaire',
  "changement de nature de l'exploitation": 'nature-de-l-exploitation',
  'changement de producteur': 'producteur',
  'changement de dispositif de stockage': 'dispositif-de-stockage',
  "changement d'installateur": 'installateur',
  'changement de représentant légal': 'représentant-légal',
  'changement de fournisseur': 'fournisseur',
};
