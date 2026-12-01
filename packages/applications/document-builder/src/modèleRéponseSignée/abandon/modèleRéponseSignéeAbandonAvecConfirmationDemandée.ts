import type { ModèleRéponse } from '../modèleRéponseSignée.js';

export const modèleRéponseAbandonAvecConfirmationDemandéeFileName =
  'abandon-avec-confirmation-demandée-modèle-réponse.docx';

export type ModèleRéponseSignéeAbandonAvecConfirmationDemandée = ModèleRéponse & {
  type: 'abandon-avec-confirmation-demandée';
  data: {
    dateDemande: string;
    justificationDemande: string;
    referenceParagrapheAbandon: string;
    contenuParagrapheAbandon: string;
  };
};
