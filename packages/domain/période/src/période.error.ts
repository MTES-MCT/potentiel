import { InvalidOperationError } from '@potentiel-domain/core';

export class ImportDéjàInitiéError extends InvalidOperationError {
  constructor() {
    super(`Un import a déjà été initié`);
  }
}
