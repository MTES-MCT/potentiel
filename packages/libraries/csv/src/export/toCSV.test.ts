import { test } from 'node:test';

import { expect } from 'chai';
import { parse } from 'csv-parse/sync';

import { toCSV } from './toCSV.js';

test(`Étant donné des données à exporter en CSV
  Quand on transforme les données en CSV
  Alors le contenu du CSV doit correspondre au contenu transformé`, async () => {
  const data = [
    {
      props1: 'A',
      props2: 'B',
    },
    {
      props1: 'C',
      props2: 'D',
    },
  ];
  const csv = await toCSV({ data, fields: ['props1', 'props2'] });

  const expected = `"props1";"props2"\n"A";"B"\n"C";"D"`;

  expect(csv.trim()).to.eq(expected);
});

test(`Étant donné des données à exporter en CSV
  Quand on transforme les données en CSV en ne sélectionnant que certains champs
  Alors le contenu du CSV doit se baser sur les champs séléctionnés`, async () => {
  const data = [
    {
      props1: 'A',
      props2: 'B',
    },
    {
      props1: 'C',
      props2: 'D',
    },
    {
      props2: 'E',
      props3: 'F',
    },
  ];
  const csv = await toCSV({ data, fields: [{ label: 'Props 1', value: 'props1' }] });

  const expected = `"Props 1"\n"A"\n"C"`;

  expect(csv.trim()).to.eq(expected);
});

for (const value of [
  '=1+1',
  '+1+1',
  '-1+1',
  '@SUM(1,1)',
  '\t=1+1',
  '\r=1+1',
  '\n=1+1',
  '  =1+1',
  '=HYPERLINK("https://example.com";"lien")',
]) {
  test(`Une valeur CSV commençant par ${JSON.stringify(value)} ne doit pas être interprétée comme une formule`, async () => {
    const csv = await toCSV({ data: [{ nomProjet: value }], fields: ['nomProjet'] });
    const records: string[][] = parse(csv, { bom: true, delimiter: ';' });

    expect(records).to.deep.equal([['nomProjet'], [`'${value}`]]);
  });
}

test('Les en-têtes et les valeurs par défaut sont protégés, sans modifier les nombres', async () => {
  const csv = await toCSV({
    data: [{ valeur: -42 }, {}],
    fields: [{ label: '=1+1', value: 'valeur' }],
    parserOptions: { defaultValue: '=2+2' },
  });
  const records: string[][] = parse(csv, { bom: true, delimiter: ';' });

  expect(records).to.deep.equal([["'=1+1"], ['-42'], ["'=2+2"]]);
});

test('Les formateurs et le délimiteur personnalisés sont conservés', async () => {
  const formatter = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const csv = await toCSV({
    data: [{ valeur: '=1+1', autre: 'normal' }],
    fields: [
      { label: '@titre', value: 'valeur' },
      { label: 'autre', value: 'autre' },
    ],
    parserOptions: {
      delimiter: ',',
      formatters: {
        header: (value) => formatter(`header:${value}`),
        string: (value) => formatter(`string:${value}`),
      },
    },
  });
  const records: string[][] = parse(csv, { bom: true, delimiter: ',' });

  expect(records).to.deep.equal([
    ["header:'@titre", 'header:autre'],
    ["string:'=1+1", 'string:normal'],
  ]);
});
