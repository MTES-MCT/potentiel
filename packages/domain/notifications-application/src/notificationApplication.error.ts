import { InvalidOperationError } from '@potentiel-domain/core';

export class NotificationApplicationInexistanteError extends InvalidOperationError {
  constructor() {
    super("La notification n'existe pas");
  }
}
