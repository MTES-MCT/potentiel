import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import { FormattedDate } from '@/components/atoms/FormattedDate';
import { TimelineItemFile, type TimelineItemProps } from '@/components/organisms/timeline';

export const mapToAchèvementModifiéTimelineItemProps = (
  event: Lauréat.Achèvement.AchèvementModifiéEvent | Lauréat.Achèvement.AchèvementModifiéEventV1,
): TimelineItemProps => {
  const {
    identifiantProjet,
    date,
    dateTransmissionAuCocontractant,
    utilisateur,
    attestation,
    preuveTransmissionAuCocontractant,
  } = event.payload;

  const attestationConformité = attestation
    ? Lauréat.Achèvement.DocumentAchèvement.attestationConformité({
        identifiantProjet,
        enregistréLe: date,
        attestation,
      })
    : undefined;

  const rapport =
    event.type !== 'AchèvementModifié-V1' && event.payload.rapportAssocié
      ? Lauréat.Achèvement.DocumentAchèvement.rapportAssocié({
          identifiantProjet,
          enregistréLe: date,
          rapportAssocie: event.payload.rapportAssocié,
        })
      : undefined;

  const preuveTransmission = preuveTransmissionAuCocontractant
    ? Lauréat.Achèvement.DocumentAchèvement.preuveTransmissionAttestationConformité({
        identifiantProjet,
        dateTransmissionAuCocontractant,
        preuveTransmissionAuCocontractant,
      })
    : undefined;

  const raison: string | undefined = 'raison' in event.payload ? event.payload.raison : undefined;

  return {
    date,
    title: 'Achèvement réel modifié',
    actor: utilisateur,
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Date d'achèvement réel :{' '}
          <span className="font-semibold">
            {<FormattedDate date={dateTransmissionAuCocontractant} />}
          </span>
        </div>
        {attestationConformité && (
          <TimelineItemFile
            document={attestationConformité}
            label="Télécharger l'attestation de conformité"
            ariaLabel={`Télécharger l'attestation de conformité du projet achevé le ${formatDateToText({ date, formatLong: true })}`}
          />
        )}
        {rapport && (
          <TimelineItemFile
            label="Télécharger le rapport associé"
            document={rapport}
            ariaLabel={`Télécharger le rapport associé du projet achevé le ${formatDateToText({ date: dateTransmissionAuCocontractant, formatLong: true })}`}
          />
        )}
        {preuveTransmission && (
          <TimelineItemFile
            label="Télécharger la preuve de transmission au Cocontractant"
            document={preuveTransmission}
            ariaLabel={`Télécharger la preuve de transmission au Cocontractant du projet achevé le ${formatDateToText({ date: dateTransmissionAuCocontractant, formatLong: true })}`}
          />
        )}
      </div>
    ),
    reason: raison,
  };
};
