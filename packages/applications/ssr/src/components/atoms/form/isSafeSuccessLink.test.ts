import { describe, it } from 'node:test';

import { expect } from 'chai';

import { isSafeSuccessLink } from './isSafeSuccessLink';

describe('isSafeSuccessLink', () => {
  for (const url of [
    '/',
    '/laureats/projet',
    '/laureats/projet?retour=1#detail',
    '/laureats/projet%2F1?retour=https%3A%2F%2Fexample.com',
  ]) {
    it(`accepte le lien interne ${url}`, () => {
      expect(isSafeSuccessLink(url)).to.equal(true);
    });
  }

  for (const url of [
    'https://evil.example/',
    '//evil.example/',
    '/\\evil.example/',
    '/\t/evil.example/',
    '/\n/evil.example/',
    '/\r/evil.example/',
    '/\u0000/evil.example/',
    '/\u007f/evil.example/',
    ' /laureats',
    'javascript:alert(1)',
    'data:text/html,test',
    '',
  ]) {
    it(`refuse le lien externe ${JSON.stringify(url)}`, () => {
      expect(isSafeSuccessLink(url)).to.equal(false);
    });
  }
});
