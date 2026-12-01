import type { NotificationApplicationAjoutéeEvent } from './ajouter/ajouterNotificationApplication.event.js';

export type FormatterCléNotificationProps = Pick<
  NotificationApplicationAjoutéeEvent['payload'],
  'typeNotification' | 'domaine' | 'identifiantProjet' | 'date'
>;

export const formatterCléNotification = ({
  typeNotification,
  domaine,
  identifiantProjet,
  date,
}: FormatterCléNotificationProps) => `${typeNotification}#${identifiantProjet}#${domaine}#${date}`;
