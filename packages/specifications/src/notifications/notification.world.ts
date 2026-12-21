import { DateTime, Email } from '@potentiel-domain/common';
import type { Notification } from '@potentiel-domain/notifications';

import type { PotentielWorld } from '../potentiel.world.js';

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
      domaine: mapDomaineLabelToDomaineEtEventType[data.domaine]?.domaine ?? '',
      eventType: mapDomaineLabelToDomaineEtEventType[data.domaine]?.eventType ?? '',
      date: DateTime.convertirEnValueType(new Date(data.date)),
      nomProjet: this.potentielWorld.lauréatWorld.enregistrerChangementNomProjetFixture.aÉtéCréé
        ? this.potentielWorld.lauréatWorld.enregistrerChangementNomProjetFixture.nomProjet
        : this.potentielWorld.candidatureWorld.importerCandidature.dépôtValue.nomProjet,
      estLue: data.estLue,
    };
  }
}

type DomaineEtEventType = Pick<Notification.NotificationEntity, 'domaine' | 'eventType'>;

const mapDomaineLabelToDomaineEtEventType: Record<string, DomaineEtEventType> = {
  'changement de puissance': {
    domaine: 'puissance',
    eventType: 'ChangementPuissanceEnregistré-V1',
  },
  'changement du nom du projet': {
    domaine: 'nom-projet',
    eventType: 'ChangementNomProjetEnregistré-V1',
  },
  "changement d'actionnaire": {
    domaine: 'actionnaire',
    eventType: 'ChangementActionnaireEnregistré-V1',
  },
  "changement de nature de l'exploitation": {
    domaine: 'nature-de-l-exploitation',
    eventType: 'ChangementNatureDeLExploitationEnregistré-V1',
  },
  'changement de producteur': {
    domaine: 'producteur',
    eventType: 'ChangementProducteurEnregistré-V1',
  },
  'changement de dispositif de stockage': {
    domaine: 'dispositif-de-stockage',
    eventType: 'ChangementDispositifDeStockageEnregistré-V1',
  },
  "changement d'installateur": {
    domaine: 'installateur',
    eventType: 'ChangementInstallateurEnregistré-V1',
  },
  'changement de représentant légal': {
    domaine: 'représentant-légal',
    eventType: 'ChangementReprésentantLégalEnregistré-V1',
  },
  'changement de fournisseur': {
    domaine: 'fournisseur',
    eventType: 'ChangementFournisseurEnregistré-V1',
  },
};
