import { readdir, readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';

import { Command, Flags } from '@oclif/core';
import z from 'zod';

import { DocumentProjet } from '@potentiel-domain/projet';
import { upload } from '@potentiel-libraries/file-storage';

import { dbSchema, s3Schema } from '#helpers';

const envSchema = z.object({ ...dbSchema.shape, ...s3Schema.shape });

const parseDocumentKey = async (input: string) => {
  if (URL.canParse(input)) {
    const url = new URL(input);
    return parseDocumentKey(url.pathname);
  }

  return (
    decodeURIComponent(input)
      // strip leading slash and 'documents/' prefix
      .replace(/^\/?(.*)/, '$1')
      .replace('documents/', '')
  );
};

const getDefaultFile = async ({ options }: { options: { name: string } }) => {
  // hack due to oclif running this function twice
  if (options.name !== 'file') {
    return undefined;
  }
  const SCALINGO_UPLOAD_DIR = '/tmp/uploads';
  const files = await readdir(SCALINGO_UPLOAD_DIR);

  if (files.length === 0) {
    return undefined;
  }
  if (files.length > 1) {
    console.warn('Multiple files found in /tmp/uploads, specify --file.');
    return undefined;
  }

  console.log(`Defaulting to scalingo's upload directory, found "${files[0]}"`);

  return `${SCALINGO_UPLOAD_DIR}/${files[0]}`;
};

export class UploadFilesCommand extends Command {
  static override description = '';
  static flags = {
    documentKey: Flags.string({
      description: 'Key or URL of the document',
      required: true,
      parse: parseDocumentKey,
    }),
    file: Flags.file({
      exists: true,
      description:
        'Path to the file to upload. May be omitted when using with "scalingo run --file"',
      default: getDefaultFile,
      required: true,
    }),
  };

  async init() {
    envSchema.parse(process.env);
  }

  async run() {
    const { flags } = await this.parse(UploadFilesCommand);
    const { file, documentKey } = flags;

    const document = DocumentProjet.convertirEnValueType(documentKey);

    const buffer = await readFile(file);
    const readableStream = Readable.toWeb(Readable.from(buffer));

    await upload(document.formatter(), readableStream);

    console.log(`File uploaded successfully for document: ${document.formatter()}`);
  }
}
