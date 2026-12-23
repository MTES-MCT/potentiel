import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';

import Docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';

import { getLogger } from '@potentiel-libraries/monitoring';

import { assets } from '../assets.js';
import {
  type ModèleRéponseAbandon,
  modèleRéponseAbandonFileName,
} from './abandon/modèleRéponseSignéeAbandon.js';
import {
  type ModèleRéponseActionnaire,
  modèleRéponseActionnaireFileName,
} from './actionnaire/modèleRéponseSignéeActionnaire.js';
import {
  type ModèleRéponseDélaiAchèvement,
  modèleRéponseDélaiAchèvementFileName,
} from './délai/modèleRéponseSignéeDélaiAchèvement.js';
import {
  type ModèleRéponseDélaiEssais,
  modèleRéponseDélaiEssaisFileName,
} from './délai/modèleRéponseSignéeDélaiEssais.js';
import {
  type ModèleRéponseMainlevée,
  modèleRéponseMainlevéeFileName,
} from './garantiesFinancières/modèleRéponseSignéeMainlevée.js';
import {
  type ModèleMiseEnDemeure,
  modèleRéponseMiseEnDemeureFileName,
} from './garantiesFinancières/modèleRéponseSignéeMiseEnDemeure.js';
import {
  type ModèleRéponsePuissance,
  modèleRéponsePuissanceFileName,
} from './puissance/modèleRéponseSignéePuissance.js';
import {
  type ModèleRéponseRecours,
  modèleRéponseRecoursFileName,
} from './recours/modèleRéponseSignéeRecours.js';

export type ModèleRéponseParType =
  | ModèleMiseEnDemeure
  | ModèleRéponseAbandon
  | ModèleRéponseRecours
  | ModèleRéponseMainlevée
  | ModèleRéponseActionnaire
  | ModèleRéponsePuissance
  | ModèleRéponseDélaiAchèvement
  | ModèleRéponseDélaiEssais;

export type GénérerModèleRéponseOptions = ModèleRéponseParType & { logoDrealInstructrice?: string };

export type GénérerModèleRéponsePort = (
  options: GénérerModèleRéponseOptions,
) => Promise<ReadableStream>;

export const générerModèleRéponseAdapter: GénérerModèleRéponsePort = async ({
  type,
  logoDrealInstructrice,
  data,
}) => {
  const loadZip = (filePath: string) => {
    const content = fs.readFileSync(filePath, 'binary');
    return new PizZip(content);
  };

  const templateFilePath = getModèleRéponseFilePath(type);
  const skeletonFilePath = path.resolve(assets.docxFolderPath, 'skeleton.docx');

  const skeletonZip = loadZip(skeletonFilePath);
  const zip = loadZip(templateFilePath);

  // replace headers and footers with the skeleton content
  for (const file of ['header1', 'header2', 'header3', 'footer1', 'footer2', 'footer3']) {
    const skeletonFile = skeletonZip.file(`word/${file}.xml`);

    if (skeletonFile) {
      zip.file(`word/${file}.xml`, skeletonFile.asText());
    }
  }

  if (logoDrealInstructrice) {
    const logoFilePath = path.resolve(assets.imagesFolderPath, `${logoDrealInstructrice}.png`);
    try {
      const imageContents = fs.readFileSync(logoFilePath, 'binary');
      zip.file('word/media/image1.png', imageContents, { binary: true });
    } catch (error) {
      getLogger('DocumentBuilder.ModèleRéponseSignée').warn(
        `Logo introuvable, le logo par défaut du template est conservé`,
        { logoDrealInstructrice, logoFilePath, type, error },
      );
    }
  }

  const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
  doc.render(data);

  const buf = doc.getZip().generate({
    type: 'nodebuffer',
    // compression: DEFLATE adds a compression step.
    // For a 50MB output document, expect 500ms additional CPU time
    compression: 'DEFLATE',
  });

  return Readable.toWeb(Readable.from(buf));
};

const getModèleRéponseFilePath = (type: GénérerModèleRéponseOptions['type']) => {
  const modèles: Record<GénérerModèleRéponseOptions['type'], string> = {
    abandon: modèleRéponseAbandonFileName,
    recours: modèleRéponseRecoursFileName,
    mainlevée: modèleRéponseMainlevéeFileName,
    'mise-en-demeure': modèleRéponseMiseEnDemeureFileName,
    actionnaire: modèleRéponseActionnaireFileName,
    puissance: modèleRéponsePuissanceFileName,
    'délai-achèvement': modèleRéponseDélaiAchèvementFileName,
    'délai-essais': modèleRéponseDélaiEssaisFileName,
  };
  if (!modèles[type]) {
    throw new Error(`Modèle Inconnu : ${type}`);
  }
  return path.resolve(assets.docxFolderPath, modèles[type]);
};
