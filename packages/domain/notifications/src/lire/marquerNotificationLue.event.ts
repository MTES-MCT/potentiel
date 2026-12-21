import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

export type NotificationMarquéeLueEvent = DomainEvent<
  'NotificationMarquéeLue-V1',
  {
    typeNotification: 'information-enregistrée';
    domaine: string;
    eventType: string;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
    identifiantUtilisateur: Email.RawType;
  }
>;
