import { setTimeout } from 'node:timers/promises';

import { executeSelect } from '@potentiel-libraries/pg-helpers';

/**
 * Attend la fin des sagas en cours, qui peuvent encore publier des évènements donnant lieu à un mail.
 * Les sagas en erreur sont ignorées (rejouées uniquement au redémarrage des subscribers),
 * ainsi que la génération des attestations, qui ne publie pas d'évènement.
 */
export const attendreFinDesSagas = async () => {
  while (true) {
    const sagasEnCours = await executeSelect<{ stream_id: string }>(
      `
        SELECT stream_id
        FROM event_store.pending_acknowledgement
        WHERE subscriber_name LIKE '%-saga'
          AND subscriber_name <> 'attestation-saga'
          AND error IS NULL
        LIMIT 1;
      `,
    );

    if (!sagasEnCours.length) {
      return;
    }

    await setTimeout(500);
  }
};
