import { mediator } from 'mediateur';

import { DateTime } from '@potentiel-domain/common';
import { Option } from '@potentiel-libraries/monads';

import type { EnregistrerDocumentProjetCommand } from '#document-projet';
import type { LauréatNotifiéEvent } from '#lauréat';
import { DocumentGarantiesFinancières, GarantiesFinancières } from '#lauréat/garanties-financières';
import type { RécupererConstitutionGarantiesFinancièresPort } from '#lauréat/garanties-financières/port';
import type { Candidature, Éliminé } from '#projet';
import type { ImporterGarantiesFinancièresCommand } from '../../actuelles/importer/importerGarantiesFinancières.command.js';

export const handleLauréatNotifié = async (
  { payload: { identifiantProjet, notifiéLe } }: LauréatNotifiéEvent,
  récupererConstitutionGarantiesFinancières: RécupererConstitutionGarantiesFinancièresPort,
) => {
  const recours = await mediator.send<Éliminé.Recours.ConsulterRecoursQuery>({
    type: 'Éliminé.Recours.Query.ConsulterRecours',
    data: {
      identifiantProjetValue: identifiantProjet,
    },
  });

  if (Option.isSome(recours)) {
    return;
  }

  const candidature = await mediator.send<Candidature.ConsulterCandidatureQuery>({
    type: 'Candidature.Query.ConsulterCandidature',
    data: {
      identifiantProjet,
    },
  });

  if (Option.isNone(candidature)) {
    throw new Error(`Candidature non trouvée`);
  }

  const constitutionGarantiesFinancières = await récupererConstitutionGarantiesFinancières(
    candidature.identifiantProjet,
  );

  if (!candidature.dépôt.garantiesFinancières) {
    return;
  }

  const garantiesFinancières = GarantiesFinancières.convertirEnValueType({
    type: candidature.dépôt.garantiesFinancières.type.type,
    dateÉchéance: candidature.dépôt.garantiesFinancières.estAvecDateÉchéance()
      ? candidature.dépôt.garantiesFinancières.dateÉchéance.formatter()
      : undefined,
    constitution: constitutionGarantiesFinancières
      ? {
          attestation: constitutionGarantiesFinancières.attestation,
          date: constitutionGarantiesFinancières.dateConstitution,
        }
      : undefined,
  });

  if (constitutionGarantiesFinancières?.attestation) {
    await mediator.send<EnregistrerDocumentProjetCommand>({
      type: 'Document.Command.EnregistrerDocumentProjet',
      data: {
        documentProjet: DocumentGarantiesFinancières.attestationActuelle({
          identifiantProjet,
          dateConstitution: constitutionGarantiesFinancières.dateConstitution,
          attestation: constitutionGarantiesFinancières.attestation,
        }),
        content: constitutionGarantiesFinancières.attestation.content,
      },
    });
  }

  await mediator.send<ImporterGarantiesFinancièresCommand>({
    type: 'Lauréat.GarantiesFinancières.Command.Importer',
    data: {
      identifiantProjet: candidature.identifiantProjet,
      garantiesFinancières,
      importéLe: DateTime.convertirEnValueType(notifiéLe),
    },
  });
};
