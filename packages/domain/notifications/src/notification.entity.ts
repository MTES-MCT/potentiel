import type { DateTime, Email } from '@potentiel-domain/common';
import type { Entity } from '@potentiel-domain/entity';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

export type NotificationEntity = Entity<
  'notification',
  {
    typeNotification: 'information-enregistrée';
    domaine: string;
    eventType: string;
    identifiantUtilisateur: Email.RawType;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
    estLue?: true;
  }
>;
