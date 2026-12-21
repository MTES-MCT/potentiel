import { match } from 'ts-pattern';

import { Email } from '@potentiel-domain/common';
import { AbstractAggregate } from '@potentiel-domain/core';

import type { NotificationAjoutéeEvent } from './ajouter/ajouterNotification.event.js';
import type { AjouterNotificationOptions } from './ajouter/ajouterNotification.options.js';
import type { NotificationMarquéeLueEvent } from './lire/marquerNotificationLue.event.js';
import type { MarquerNotificationLueOptions } from './lire/marquerNotificationLue.options.js';
import { NotificationDéjàLueError, NotificationInexistanteError } from './notification.error.js';
import type { NotificationEvent } from './notification.event.js';

export class NotificationAggregate extends AbstractAggregate<NotificationEvent, 'notification'> {
  #notifications = new Map<string, { lue: boolean }>();

  get identifiantUtilisateur() {
    return Email.convertirEnValueType(this.aggregateId.split('|')[1]);
  }

  async ajouter({ domaine, identifiantProjet, date }: AjouterNotificationOptions) {
    const event: NotificationAjoutéeEvent = {
      type: 'NotificationAjoutée-V1',
      payload: {
        typeNotification: 'information-enregistrée',
        domaine,
        identifiantProjet: identifiantProjet.formatter(),
        date: date.formatter(),
        identifiantUtilisateur: this.identifiantUtilisateur.formatter(),
      },
    };

    if (this.#notificationExiste(event.payload)) {
      return;
    }

    await this.publish(event);
  }

  async marquerLue({ domaine, identifiantProjet, date }: MarquerNotificationLueOptions) {
    const event: NotificationMarquéeLueEvent = {
      type: 'NotificationMarquéeLue-V1',
      payload: {
        typeNotification: 'information-enregistrée',
        domaine,
        identifiantProjet: identifiantProjet.formatter(),
        date: date.formatter(),
        identifiantUtilisateur: this.identifiantUtilisateur.formatter(),
      },
    };

    console.log('viovio', this.#notifications);
    console.log('payload', {
      typeNotification: 'information-enregistrée',
      domaine,
      identifiantProjet: identifiantProjet.formatter(),
      date: date.formatter(),
      identifiantUtilisateur: this.identifiantUtilisateur.formatter(),
    });

    if (!this.#notificationExiste(event.payload)) {
      throw new NotificationInexistanteError();
    }

    if (this.#notificationLue(event.payload)) {
      throw new NotificationDéjàLueError();
    }

    await this.publish(event);
  }

  #notificationExiste(props: FormatterCléNotificationProps) {
    return this.#notifications.has(formatterCléNotification(props));
  }

  #notificationLue(props: FormatterCléNotificationProps) {
    return this.#notifications.get(formatterCléNotification(props))?.lue ?? false;
  }

  apply(event: NotificationEvent) {
    match(event)
      .with({ type: 'NotificationAjoutée-V1' }, this.applyNotificationAjoutée.bind(this))
      .with({ type: 'NotificationMarquéeLue-V1' }, this.applyNotificationMarquéeLue.bind(this))
      .exhaustive();
  }

  applyNotificationAjoutée({ payload }: NotificationAjoutéeEvent) {
    this.#notifications.set(formatterCléNotification(payload), { lue: false });
  }
  applyNotificationMarquéeLue({ payload }: NotificationMarquéeLueEvent) {
    this.#notifications.set(formatterCléNotification(payload), { lue: true });
  }
}

type FormatterCléNotificationProps = Pick<
  NotificationAjoutéeEvent['payload'],
  'typeNotification' | 'domaine' | 'identifiantProjet' | 'date'
>;

const formatterCléNotification = ({
  typeNotification,
  domaine,
  identifiantProjet,
  date,
}: FormatterCléNotificationProps) => `${typeNotification}#${identifiantProjet}#${domaine}#${date}`;
