import { executeQuery, executeSelect } from '@potentiel-libraries/pg-helpers';

import { attendreFinDesSagas } from '#helpers/process';

type SubscriberNotificationEmail = {
  stream_category: string;
  subscriber_name: string;
  filter: Array<string> | null;
};

/**
 * Retire de la base les subscribers responsables de l'envoi des mails.
 * Le trigger `notify_subscribers` ne leur transmet alors plus aucun évènement,
 * sans avoir à arrêter ou reconfigurer le process subscribers.
 *
 * ⚠️ Un redémarrage du process subscribers les réenregistre.
 */
export const désactiverNotificationsEmail = () =>
  executeSelect<SubscriberNotificationEmail>(
    `
      DELETE FROM event_store.subscriber
      WHERE subscriber_name = 'notifications-email'
      RETURNING stream_category, subscriber_name, filter;
    `,
  );

type RéactiverNotificationsEmailProps = {
  subscribers: ReadonlyArray<SubscriberNotificationEmail>;
};

export const réactiverNotificationsEmail = async ({
  subscribers,
}: RéactiverNotificationsEmailProps) => {
  await attendreFinDesSagas();

  for (const { stream_category, subscriber_name, filter } of subscribers) {
    await executeQuery(
      `
        INSERT INTO event_store.subscriber (stream_category, subscriber_name, filter)
        VALUES ($1, $2, $3)
        ON CONFLICT (stream_category, subscriber_name) DO NOTHING;
      `,
      stream_category,
      subscriber_name,
      filter && JSON.stringify(filter),
    );
  }
};
