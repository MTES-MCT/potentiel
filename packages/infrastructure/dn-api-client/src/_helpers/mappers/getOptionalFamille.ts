import { createDossierAccessor, type GetDossierQuery } from '../../graphql/index.js';

type GetOptionelFamilleProps = {
  champs: GetDossierQuery['dossier']['champs'];
};

export const getOptionalFamille = ({ champs }: GetOptionelFamilleProps): string | undefined => {
  const accessor = createDossierAccessor(champs, {
    famille: 'Famille de candidature',
  });

  const famille = accessor.getStringValue('famille');

  return famille === 'Famille 1' ? '1' : famille === 'Famille 2' ? '2' : undefined;
};
