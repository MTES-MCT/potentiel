import { match } from 'ts-pattern';

import { Email } from '@potentiel-domain/common';
import { AbstractAggregate } from '@potentiel-domain/core';

import type { NotificationApplicationAjoutéeEvent } from './ajouter/ajouterNotificationApplication.event.js';
import type { AjouterNotificationApplicationOptions } from './ajouter/ajouterNotificationApplication.options.js';
import { NotificationApplicationInexistanteError } from './notificationApplication.error.js';
import type { NotificationApplicationEvent } from './notificationApplication.event.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimer/supprimerNotificationApplication.event.js';
import type { SupprimerNotificationApplicationOptions } from './supprimer/supprimerNotificationApplication.options.js';

export class NotificationApplicationAggregate extends AbstractAggregate<
  NotificationApplicationEvent,
  'notification-application'
> {
  #notifications = new Set<string>();

  get identifiantUtilisateur() {
    return Email.convertirEnValueType(this.aggregateId.split('|')[1]);
  }

  async ajouter({
    domaine,
    identifiantProjet,
    dateChangement,
  }: AjouterNotificationApplicationOptions) {
    const event: NotificationApplicationAjoutéeEvent = {
      type: 'NotificationApplicationAjoutée-V1',
      payload: {
        domaine,
        identifiantProjet: identifiantProjet.formatter(),
        dateChangement: dateChangement.formatter(),
        identifiantUtilisateur: this.identifiantUtilisateur.formatter(),
      },
    };

    if (this.#notificationExiste(event.payload)) {
      return;
    }

    await this.publish(event);
  }

  async supprimer({
    domaine,
    identifiantProjet,
    dateChangement,
  }: SupprimerNotificationApplicationOptions) {
    const event: NotificationApplicationSuppriméeEvent = {
      type: 'NotificationApplicationSupprimée-V1',
      payload: {
        domaine,
        identifiantProjet: identifiantProjet.formatter(),
        dateChangement: dateChangement.formatter(),
        identifiantUtilisateur: this.identifiantUtilisateur.formatter(),
      },
    };

    if (!this.#notificationExiste(event.payload)) {
      throw new NotificationApplicationInexistanteError();
    }

    await this.publish(event);
  }

  #notificationExiste(props: FormatterCléNotificationProps) {
    return this.#notifications.has(formatterCléNotification(props));
  }

  apply(event: NotificationApplicationEvent) {
    match(event)
      .with(
        { type: 'NotificationApplicationAjoutée-V1' },
        this.applyNotificationApplicationAjoutée.bind(this),
      )
      .with(
        { type: 'NotificationApplicationSupprimée-V1' },
        this.applyNotificationApplicationSupprimée.bind(this),
      )
      .exhaustive();
  }

  applyNotificationApplicationAjoutée({ payload }: NotificationApplicationAjoutéeEvent) {
    this.#notifications.add(formatterCléNotification(payload));
  }
  applyNotificationApplicationSupprimée({ payload }: NotificationApplicationSuppriméeEvent) {
    this.#notifications.delete(formatterCléNotification(payload));
  }
}

type FormatterCléNotificationProps = Pick<
  NotificationApplicationAjoutéeEvent['payload'],
  'domaine' | 'identifiantProjet' | 'dateChangement'
>;
const formatterCléNotification = ({
  domaine,
  identifiantProjet,
  dateChangement,
}: FormatterCléNotificationProps) => `${identifiantProjet}#${domaine}#${dateChangement}`;
