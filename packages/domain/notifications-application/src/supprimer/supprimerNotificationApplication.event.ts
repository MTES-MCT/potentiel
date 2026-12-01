import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type * as TypeNotification from '../typeNotification.valueType.js';

export type NotificationApplicationSuppriméeEvent = DomainEvent<
  'NotificationApplicationSupprimée-V1',
  {
    typeNotification: TypeNotification.RawType;
    domaine: AppelOffre.DomainesAvecInformationEnregistrée;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
    identifiantUtilisateur: Email.RawType;
  }
>;
