import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { DateTime, Email } from '@potentiel-domain/common';
import type { Entity } from '@potentiel-domain/entity';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type * as TypeNotification from './typeNotification.valueType.js';

export type NotificationApplicationEntity = Entity<
  'notification-application',
  {
    typeNotification: TypeNotification.RawType;
    domaine: AppelOffre.DomainesAvecInformationEnregistrée;
    identifiantUtilisateur: Email.RawType;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
  }
>;
