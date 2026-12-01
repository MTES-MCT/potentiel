import { describe, it } from 'node:test';

import { expect } from 'chai';

import { booleanSchema } from './schemaBase.js';

describe('booleanSchema', () => {
  it('supports boolean values', () => {
    expect(booleanSchema.parse(true)).to.equal(true);
    expect(booleanSchema.parse(false)).to.equal(false);
  });

  it('supports oui/non values', () => {
    expect(booleanSchema.parse('oui')).to.equal(true);
    expect(booleanSchema.parse('non')).to.equal(false);
    expect(booleanSchema.parse('OUI')).to.equal(true);
    expect(booleanSchema.parse('NON')).to.equal(false);
    expect(booleanSchema.parse('Oui')).to.equal(true);
    expect(booleanSchema.parse('Non')).to.equal(false);
  });

  it('supports true/false values', () => {
    expect(booleanSchema.parse('true')).to.equal(true);
    expect(booleanSchema.parse('false')).to.equal(false);
    expect(booleanSchema.parse('TRUE')).to.equal(true);
    expect(booleanSchema.parse('False')).to.equal(false);
    expect(booleanSchema.parse('True')).to.equal(true);
    expect(booleanSchema.parse('False')).to.equal(false);
  });
});
