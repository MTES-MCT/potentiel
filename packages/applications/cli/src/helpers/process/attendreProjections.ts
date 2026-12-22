import { setTimeout } from 'node:timers/promises';

import { executeSelect } from '@potentiel-libraries/pg-helpers';

type AttendreProjectionsProps = {
  identifiantProjet: string;
};

/**
 * Attend que les projections du projet soient à jour.
 * Les projectors s'exécutent en parallèle : sans cette attente, un évènement (ex: abandon accordé)
 * peut être projeté avant celui qui crée la projection (ex: abandon demandé).
 *
 * Les évènements en erreur sont ignorés, ils ne sont rejoués qu'au redémarrage des subscribers.
 */
export const attendreProjections = async ({ identifiantProjet }: AttendreProjectionsProps) => {
  while (true) {
    const projectionsEnCours = await executeSelect<{ stream_id: string }>(
      `
        SELECT stream_id
        FROM event_store.pending_acknowledgement
        WHERE split_part(stream_id, '|', 2) = $1
          AND subscriber_name = 'projector'
          AND error IS NULL
        LIMIT 1;
      `,
      identifiantProjet,
    );

    if (!projectionsEnCours.length) {
      return;
    }

    await setTimeout(50);
  }
};
