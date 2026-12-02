import { InvalidOperationError } from '@potentiel-domain/core';

export class NotificationInexistanteError extends InvalidOperationError {
  constructor() {
    super("La notification n'existe pas");
  }
}
