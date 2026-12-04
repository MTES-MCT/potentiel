import { Routes } from '@potentiel-applications/routes';
import { DateTime } from '@potentiel-domain/common';
import { Période } from '@potentiel-domain/periode';

import { buildUrl, formatDateForEmail } from '#helpers';
import { sendEmail } from '#sendEmail';

export const handlePériodeImportée = async ({
  payload: { identifiantPériode, importéLe, importéPar },
}: Période.PériodeImportéeEvent) => {
  const { appelOffre, période } =
    Période.IdentifiantPériode.convertirEnValueType(identifiantPériode);
  await sendEmail({
    key: 'période/importer',
    recipients: [importéPar],
    values: {
      appel_offre: appelOffre,
      période: période,
      date_import: formatDateForEmail(DateTime.convertirEnValueType(importéLe).date),
      url: buildUrl(Routes.Période.lister({ appelOffre, statut: 'a-notifier' })),
    },
  });
};
