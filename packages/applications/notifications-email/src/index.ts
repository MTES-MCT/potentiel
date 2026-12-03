// Accès

// Notifications
export type {
  EnvoyerNotificationEmailCommand,
  SendEmailPort,
} from './envoyerNotificationEmail.command.js';
export { registerNotificationsEmailCommands } from './register.js';
export type { EmailPayload, SendEmail } from './sendEmail.js';
export { sendEmail } from './sendEmail.js';
export * as AccèsNotificationEmail from './subscribers/accès/accès.notifications.js';
// Candidature
export * as CandidatureNotificationEmail from './subscribers/candidature/candidature.notifications.js';
// Lauréat
export * as AbandonNotificationEmail from './subscribers/lauréat/abandon/abandon.notifications.js';
export * as AchèvementNotificationEmail from './subscribers/lauréat/achèvement/achèvement.notifications.js';
export * as ActionnaireNotificationEmail from './subscribers/lauréat/actionnaire/actionnaire.notifications.js';
export * as DélaiNotificationEmail from './subscribers/lauréat/délai/délai.notifications.js';
export * as FournisseurNotificationEmail from './subscribers/lauréat/fournisseur/founisseur.notifications.js';
export * as GarantiesFinancièresNotificationEmail from './subscribers/lauréat/garanties-financières/garantiesFinancières.notifications.js';
export * as InstallationNotificationEmail from './subscribers/lauréat/installation/installation.notifications.js';
export * as LauréatNotificationEmail from './subscribers/lauréat/lauréat/lauréat.notifications.js';
export * as NatureDeLExploitationNotificationEmail from './subscribers/lauréat/nature-de-l-exploitation/nature-de-l-exploitation.notifications.js';
export * as PowerPurchaseAgreementNotificationEmail from './subscribers/lauréat/power-purchase-agreement/powerPurchaseAgreement.notifications.js';
export * as ProducteurNotificationEmail from './subscribers/lauréat/producteur/producteur.notifications.js';
export * as PuissanceNotificationEmail from './subscribers/lauréat/puissance/puissance.notifications.js';
export * as ReprésentantLégalNotificationEmail from './subscribers/lauréat/représentant-légal/représentantLégal.notifications.js';
export * as TâchePlanifiéeNotificationEmail from './subscribers/lauréat/tâche-planifiée/tâche-planifiée.notifications.js';
// Période
export * as PériodeNotificationEmail from './subscribers/période/période.notifications.js';
// Utilisateur
export * as UtilisateurNotificationEmail from './subscribers/utilisateur/utilisateur.notifications.js';
export * as RecoursNotificationEmail from './subscribers/éliminé/recours/recours.notifications.js';
// Éliminé
export * as ÉliminéNotificationEmail from './subscribers/éliminé/éliminé/éliminé.notifications.js';
export type { TemplateDefinitions } from './templates/emails/index.js';
export { render } from './templates/render.js';
