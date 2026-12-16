import { match } from 'ts-pattern';

/**
 * Les autorités compétentes d'abandon, délai et puissance partagent les mêmes valeurs.
 */
export const autoritésCompétentes = ['dreal', 'dgec'] as const;

export type AutoritéCompétente = (typeof autoritésCompétentes)[number];

export const getAutoritéCompétenteLabel = (autorité: AutoritéCompétente): string =>
  match(autorité)
    .with('dreal', () => 'DREAL, DEAL')
    .with('dgec', () => 'DGEC')
    .exhaustive();
