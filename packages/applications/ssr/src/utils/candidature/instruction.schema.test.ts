import { describe, test } from 'node:test';

import { assert } from 'chai';

import { setupLocale } from '@potentiel-libraries/schema';
import {
  assertError,
  assertNoError,
  deepEqualWithRichDiff,
} from '@potentiel-libraries/schema/test';

import { type InstructionSchemaShape, instructionSchema } from '.';

setupLocale();

const minimumValuesÉliminé: Partial<Record<keyof InstructionSchemaShape, string>> = {
  statut: 'éliminé',
  motifÉlimination: "un motif d'élimination",
  noteTotale: '1',
};

const minimumValuesClassé: Partial<Record<keyof InstructionSchemaShape, string>> = {
  statut: 'classé',
  motifÉlimination: undefined,
  noteTotale: '1',
};

describe('Schema instruction', () => {
  describe('Cas nominaux', () => {
    test('Cas nominal : éliminé', () => {
      const result = instructionSchema.safeParse(minimumValuesÉliminé);

      assertNoError(result);
      const expected = {
        statut: 'éliminé',
        motifÉlimination: "un motif d'élimination",
        noteTotale: 1,
      };
      deepEqualWithRichDiff(result.data, expected);
    });

    test('Cas nominal : classé', () => {
      const result = instructionSchema.safeParse(minimumValuesClassé);
      assertNoError(result);
      const expected = {
        statut: 'classé',
        motifÉlimination: undefined,
        noteTotale: 1,
      };
      deepEqualWithRichDiff(result.data, expected);
    });
  });
  describe('Erreurs courantes', () => {
    test('Statut invalide', () => {
      const result = instructionSchema.safeParse({
        ...minimumValuesÉliminé,
        statut: 'invalide',
      });
      assert(!result.success, 'should be error');
      assertError(
        result,
        ['statut'],
        'Option invalide : une valeur parmi "éliminé"|"classé" attendue',
      );
    });
    test('Note totale invalide', () => {
      const result = instructionSchema.safeParse({
        ...minimumValuesÉliminé,
        noteTotale: 'invalid',
      });
      assert(!result.success, 'should be error');
      assertError(result, ['noteTotale'], 'Le champ doit être un nombre');
    });
    test("Éliminé sans motif d'élimination", () => {
      const result = instructionSchema.safeParse({
        ...minimumValuesÉliminé,
        motifÉlimination: undefined,
      });
      assert(!result.success, 'should be error');
      assertError(
        result,
        ['motifÉlimination'],
        '"motifÉlimination" est requis lorsque "statut" a la valeur "éliminé"',
      );
    });
    test("Classé avec motif d'élimination", () => {
      const result = instructionSchema.safeParse({
        ...minimumValuesClassé,
        motifÉlimination: "un motif d'élimination",
      });
      assert(!result.success, 'should be error');
      assertError(
        result,
        ['motifÉlimination'],
        '"motifÉlimination" ne devrait pas être renseigné lorsque "statut" a la valeur "classé"',
      );
    });
  });
});
