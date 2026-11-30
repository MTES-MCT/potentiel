import { Parser, type ParserOptions } from '@json2csv/plainjs';

// Utility type to extract string keys from a type
type FieldKeys<T> = T extends Array<infer U> ? keyof U : keyof T;

export type ToCSVProps<TData> = {
  data: Array<TData>;
  fields: FieldKeys<TData>[] | { label: string; value: FieldKeys<TData> }[];
  parserOptions?: Omit<ParserOptions, 'fields'>;
};

const neutralizeFormula = (value: string) =>
  /^[\t\r\n]|^\s*[=+\-@]/u.test(value) ? `'${value}` : value;

const defaultStringFormatter = (value: string) => `"${value.replaceAll('"', '""')}"`;

export const toCSV = async <TData extends Record<string, unknown>>({
  data,
  fields,
  parserOptions,
}: ToCSVProps<TData>) => {
  const stringFormatter = parserOptions?.formatters?.string ?? defaultStringFormatter;
  const headerFormatter = parserOptions?.formatters?.header ?? stringFormatter;

  const options: ParserOptions = {
    delimiter: ';',
    withBOM: true,
    fields,
    ...parserOptions,
    formatters: {
      ...parserOptions?.formatters,
      string: (value: string) => stringFormatter(neutralizeFormula(value)),
      header: (value: string) => headerFormatter(neutralizeFormula(value)),
    },
  };

  const csvParser = new Parser(options);
  return csvParser.parse(data);
};
