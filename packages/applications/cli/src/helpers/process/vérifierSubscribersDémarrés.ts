import { executeSelect } from '@potentiel-libraries/pg-helpers';

/**
 * Vérifie qu'un process subscribers est connecté à la base.
 * La table `event_store.subscriber` ne suffit pas : elle reste remplie quand le process est arrêté.
 */
export const vérifierSubscribersDémarrés = async () => {
  const connexions = await executeSelect<{ pid: number }>(
    `
      SELECT pid
      FROM pg_stat_activity
      WHERE application_name = 'potentiel_subscribers'
        AND datname = current_database();
    `,
  );

  if (!connexions.length) {
    throw new Error('❌ Les subscribers ne sont pas démarrés, les lancer avant cette commande');
  }
};
