import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

export type NotificationSuppriméeEvent = DomainEvent<
  'NotificationSupprimée-V1',
  {
    typeNotification: 'information-enregistrée';
    domaine: AppelOffre.DomainesAvecInformationEnregistrée;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
    identifiantUtilisateur: Email.RawType;
  }
>;
