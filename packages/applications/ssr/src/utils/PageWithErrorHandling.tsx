'use server';

import { redirect } from 'next/navigation';
import type { JSX } from 'react';
import type z from 'zod';

import { Routes } from '@potentiel-applications/routes';
import {
  AggregateNotFoundError,
  type DomainError,
  InvalidOperationError,
  OperationRejectedError,
} from '@potentiel-domain/core';
import { SetupLocale } from '@potentiel-libraries/schema';

import { CustomErrorPage } from '@/app/error/CustomError.page';
import { withErrorHandling } from './withErrorHandling';

SetupLocale.setup();

export const PageWithErrorHandling = async (
  render: () => Promise<JSX.Element>,
): Promise<JSX.Element> =>
  withErrorHandling(
    render,
    renderDomainError,
    redirectOnAuthenticationError,
    renderValidationError,
    renderUnknownError,
  );

const renderDomainError = (e: DomainError) => {
  if (AggregateNotFoundError.isAggregateNotFoundError(e)) {
    return <CustomErrorPage statusCode="404" type="NotFoundError" />;
  }
  if (OperationRejectedError.isOperationRejectedError(e)) {
    return <CustomErrorPage statusCode="403" type="OperationRejectedError" />;
  }
  if (InvalidOperationError.isInvalidOperationError(e)) {
    return <CustomErrorPage statusCode="400" type="InvalidOperationError" message={e.message} />;
  }

  return renderUnknownError(e);
};

const renderUnknownError = (_: Error) => {
  return <CustomErrorPage statusCode="500" type="ServerError" />;
};

const redirectOnAuthenticationError = () => {
  redirect(Routes.Auth.signIn());
};

const renderValidationError = (error: z.ZodError) => {
  const message = error.issues
    .map((issue) => `La valeur de ${issue.path.join('.')} est invalide`)
    .join('. ');

  return <CustomErrorPage statusCode="400" type="InvalidOperationError" message={message} />;
};
