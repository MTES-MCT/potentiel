import type { ModèleRéponseAbandonAccordé } from './modèleRéponseSignéeAbandon.js';
import type { ModèleRéponseSignéeAbandonAvecConfirmationDemandée } from './modèleRéponseSignéeAbandonAvecConfirmationDemandée.js';

export type ModèleRéponseAbandon =
  | ModèleRéponseSignéeAbandonAvecConfirmationDemandée
  | ModèleRéponseAbandonAccordé;
