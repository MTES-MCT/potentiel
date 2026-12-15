import Badge, { type BadgeProps } from '@codegouvfr/react-dsfr/Badge';
import type { FC } from 'react';

export type StatutDemandeBadgeProps = {
  statut:
    | 'demandé'
    | 'confirmé'
    | 'accordé'
    | 'rejeté'
    | 'annulé'
    | 'archivé'
    | 'en-instruction'
    | 'inconnu'
    | 'information-enregistrée'
    | 'confirmation-demandée';
  small?: true;
};

const convertStatutDemandeToBadgeSeverityAndLabel: Record<
  StatutDemandeBadgeProps['statut'],
  { badgeSeverity: BadgeProps['severity'] | undefined; label: string }
> = {
  demandé: { badgeSeverity: 'new', label: 'Demandé' },
  confirmé: { badgeSeverity: 'new', label: 'Confirmé' },
  accordé: { badgeSeverity: 'success', label: 'Accordé' },
  rejeté: { badgeSeverity: 'warning', label: 'Rejeté' },
  annulé: { badgeSeverity: 'warning', label: 'Annulé' },
  archivé: { badgeSeverity: undefined, label: 'Classé sans suite' },
  'confirmation-demandée': { badgeSeverity: 'info', label: 'Confirmation demandée' },
  'en-instruction': { badgeSeverity: 'info', label: 'En instruction' },
  'information-enregistrée': { badgeSeverity: 'success', label: 'Information enregistrée' },
  inconnu: { badgeSeverity: undefined, label: 'Inconnu' },
};

export const getStatutDemandeLabel = (statut: StatutDemandeBadgeProps['statut']): string =>
  convertStatutDemandeToBadgeSeverityAndLabel[statut].label;

export const StatutDemandeBadge: FC<StatutDemandeBadgeProps> = ({ statut, small }) => (
  <Badge
    noIcon
    severity={convertStatutDemandeToBadgeSeverityAndLabel[statut].badgeSeverity}
    small={small}
  >
    {getStatutDemandeLabel(statut)}
  </Badge>
);
