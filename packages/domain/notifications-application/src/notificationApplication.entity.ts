import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { DateTime, Email } from '@potentiel-domain/common';
import type { Entity } from '@potentiel-domain/entity';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

export type NotificationApplicationEntity = Entity<
  'notification-application',
  {
    typeNotification: 'information-enregistrée';
    domaine: AppelOffre.DomainesAvecInformationEnregistrée;
    identifiantUtilisateur: Email.RawType;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
  }
>;
