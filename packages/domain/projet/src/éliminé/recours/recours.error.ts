import { AggregateNotFoundError, InvalidOperationError } from '@potentiel-domain/core';

export class RecoursDéjàEnInstructionAvecLeMêmeUtilisateurDgecError extends InvalidOperationError {
  constructor() {
    super('Le recours est déjà en instruction avec le même utilisateur dgec');
  }
}

export class AucunRecoursEnCours extends AggregateNotFoundError {
  constructor() {
    super(`Aucun recours n'est en cours`);
  }
}

export class DateRecoursDansLeFuturError extends InvalidOperationError {
  constructor() {
    super("La date d'accord du recours ne peut pas être dans le futur");
  }
}
export class DateRecoursAvantDateNotificationError extends InvalidOperationError {
  constructor() {
    super("La date d'accord du recours ne peut pas antérieure à la date de notification du projet");
  }
}

export class ÉliminéInexistantError extends AggregateNotFoundError {
  constructor() {
    super(`Le projet éliminé n'existe pas`);
  }
}

export class DateRéponseSignéeAntérieureÀDateDemandeRecours extends InvalidOperationError {
  constructor() {
    super(`La date d'accord du recours ne peut pas être antérieure à la date de la demande`);
  }
}

export class RecoursDéjàArchivéError extends InvalidOperationError {
  constructor() {
    super('La demande de recours est déjà archivée');
  }
}

export class RecoursPasArchivéError extends InvalidOperationError {
  constructor() {
    super("La demande de recours n'est pas archivée");
  }
}

export class DemandeRecoursPasEnCoursError extends InvalidOperationError {
  constructor() {
    super("La demande de recours n'est pas en cours");
  }
}

export class DésarchivageRecoursEnCoursError extends InvalidOperationError {
  constructor() {
    super('Un autre recours est déjà en cours');
  }
}
