import type { ModèleRéponse } from '../modèleRéponseSignée.js';

export const modèleRéponseAbandonAccordéFileName = 'abandon-accordé-modèle-réponse.docx';

export type ModèleRéponseAbandonAccordé = ModèleRéponse & {
  type: 'abandon';
  data: {
    dateDemande: string;
    justificationDemande: string;

    status: string;

    aprèsConfirmation: boolean;

    referenceParagrapheAbandon: string;
    contenuParagrapheAbandon: string;

    dateDemandeConfirmation: string;
    dateConfirmation: string;

    avecAccordMainlevee: 'yes' | '';

    avecDemandeConfirmation: boolean;

    dateConstitutionGarantiesFinancieres: string;
  };
};
