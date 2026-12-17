import { join } from 'node:path';

import { extension, lookup } from 'mime-types';

import { DateTime } from '@potentiel-domain/common';
import { InvalidOperationError, type PlainType } from '@potentiel-domain/core';

import * as IdentifiantProjet from '../identifiantProjet.valueType.js';
import * as DossierProjet from './dossierProjet.valueType.js';

type Extension = string;
export type RawType = `${DossierProjet.RawType}/${DateTime.RawType}.${Extension}` | ``;

export type ValueType = Readonly<{
  identifiantProjet: string;
  typeDocument: string;
  dateCréation: string;
  format: string;
  formatter(): RawType;
}>;

export const bind = ({
  dateCréation,
  format,
  identifiantProjet,
  typeDocument,
}: PlainType<ValueType>): ValueType => {
  const extensionFichier = extension(format);
  estUneExtensionFichierValide(extensionFichier);

  const dossierProjet = DossierProjet.convertirEnValueType({
    identifiantProjet,
    typeDocument,
  });

  return {
    format,
    dateCréation: DateTime.convertirEnValueType(dateCréation).formatter(),
    identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet).formatter(),
    typeDocument,
    formatter() {
      /**
       * @todo Ici le valueType ne devrait pas savoir que l'enregistrement du document doit se faire dans un file system qui demande de créer un chemin de fichier (à l'aide du join)
       * cf upload.ts
       */
      return join(
        /*turbopackIgnore: true*/ dossierProjet.formatter(),
        `${dateCréation}.${extensionFichier}`,
      ) as RawType;
    },
  };
};

export const convertirEnValueType = (path: string): ValueType => {
  const res = /^([^/]+)\/(.+)\/([^/]+)\.([^/]+)$/.exec(path);
  if (!res) {
    throw new InvalidOperationError(`Le chemin du document est invalide`);
  }
  const [, identifiantProjet, typeDocument, dateCréation, extensionFichier] = res;

  const format = lookup(extensionFichier);

  if (!identifiantProjet || !typeDocument || !dateCréation || !format) {
    throw new InvalidOperationError(`Le chemin du document est invalide`);
  }

  const value = bind({
    identifiantProjet,
    typeDocument,
    dateCréation,
    format,
  });

  if (value.formatter() !== path) {
    throw new InvalidOperationError(`Le chemin du document est invalide`);
  }

  return value;
};

function estUneExtensionFichierValide(value: string | false): asserts value is string {
  if (!value) {
    throw new FormatDocumentInvalideError();
  }
}

class FormatDocumentInvalideError extends InvalidOperationError {
  constructor() {
    super(`Le format est invalide`);
  }
}

type DynamicField<TNomChamp extends string, TType> = {
  [PDocument in TNomChamp]: TType;
};

// replacement de caractères interdits dans les URLs (' ? * : ; { } /) par _
export const sanitizeCléDocument = (value: string): string =>
  value.replaceAll(/['?*:;{}/\\]/g, '_');

export const documentFactory =
  <
    TNomChampDocument extends string,
    TNomChampDate extends string,
    TNomCléDocument extends string | undefined,
  >({
    domaine,
    nomChampDate,
    nomChampDocument,
    typeDocument,
    nomCléDocument,
  }: {
    domaine: string;
    typeDocument: string;
    nomChampDocument: TNomChampDocument;
    nomChampDate: TNomChampDate;
    nomCléDocument?: TNomCléDocument;
  }) =>
  (
    payload: DynamicField<'identifiantProjet', string> &
      DynamicField<TNomChampDate, string> &
      Partial<DynamicField<TNomChampDocument, { format: string }>> &
      (TNomCléDocument extends string ? DynamicField<TNomCléDocument, string> : unknown),
  ) =>
    payload[nomChampDocument] &&
    bind({
      identifiantProjet: payload.identifiantProjet,
      typeDocument: nomCléDocument
        ? join(
            domaine,
            sanitizeCléDocument(payload[nomCléDocument as keyof typeof payload]),
            typeDocument,
          )
        : join(domaine, typeDocument),
      dateCréation: payload[nomChampDate],
      format: payload[nomChampDocument].format,
    });
