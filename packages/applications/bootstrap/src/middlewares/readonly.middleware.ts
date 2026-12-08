import type { Middleware } from 'mediateur';

import { InvalidOperationError } from '@potentiel-domain/core';

export const readonlyMiddleware: Middleware = async (message, next) => {
  if (message.type.match(/\.UseCase\./) || message.type.match(/\.Command\./)) {
    throw new InvalidOperationError("L'application est temporairement en lecture seule");
  }

  return await next();
};
