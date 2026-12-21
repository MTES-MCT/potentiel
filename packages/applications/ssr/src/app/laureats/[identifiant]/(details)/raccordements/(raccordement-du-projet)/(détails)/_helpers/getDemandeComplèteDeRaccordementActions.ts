import { Routes } from '@potentiel-applications/routes';
import type { Lauréat } from '@potentiel-domain/projet';
import type { Role } from '@potentiel-domain/utilisateur';

import type { DossierEtapeAction } from '../../../(dossier-de-raccordement)/components/DossierRaccordement';

type ÉtatDossierProps = {
  dossierAvecDCRComplète: boolean;
  dossierEnService: boolean;
  projetAchevé: boolean;
};

export type GetDemandeComplèteDeRaccordementActionsProps = ÉtatDossierProps & {
  rôle: Role.ValueType;
  dossier: Lauréat.Raccordement.ConsulterDossierRaccordementReadModel;
};
export const getDemandeComplèteDeRaccordementActions = ({
  rôle,
  dossier,
  ...étatDossier
}: GetDemandeComplèteDeRaccordementActionsProps): Array<DossierEtapeAction> => {
  const actions: Array<DossierEtapeAction> = [];

  if (aToutesLesPermissions(rôle, getPermissionsModifierRéférence(étatDossier))) {
    actions.push({
      label: 'Corriger la référence du dossier',
      href: Routes.Raccordement.corrigerRéférenceDossier(
        dossier.identifiantProjet.formatter(),
        dossier.référence.formatter(),
      ),
    });
  }

  if (aToutesLesPermissions(rôle, getPermissionsModifierDCR(étatDossier))) {
    actions.push({
      href: Routes.Raccordement.modifierDemandeComplèteRaccordement(
        dossier.identifiantProjet.formatter(),
        dossier.référence.formatter(),
      ),
      label: 'Modifier',
    });
  }

  return actions;
};

// cf. modifierRéférenceDemandeComplèteDeRaccordement.feature
const getPermissionsModifierRéférence = ({
  dossierEnService,
  projetAchevé,
}: ÉtatDossierProps): Array<Role.Policy> => [
  'raccordement.référence-dossier.modifier',
  ...(dossierEnService
    ? (['raccordement.référence-dossier.modifier-après-mise-en-service'] as const)
    : []),
  ...(projetAchevé ? (['raccordement.référence-dossier.modifier-après-achèvement'] as const) : []),
];

// les restrictions après mise en service / achèvement ne s'appliquent qu'à une DCR complète
// cf. modifierDemandeComplèteDeRaccordement.feature
const getPermissionsModifierDCR = ({
  dossierAvecDCRComplète,
  dossierEnService,
  projetAchevé,
}: ÉtatDossierProps): Array<Role.Policy> => [
  'raccordement.demande-complète-raccordement.modifier',
  ...(dossierAvecDCRComplète && dossierEnService
    ? (['raccordement.demande-complète-raccordement.modifier-après-mise-en-service'] as const)
    : []),
  ...(dossierAvecDCRComplète && projetAchevé
    ? (['raccordement.demande-complète-raccordement.modifier-après-achèvement'] as const)
    : []),
];

const aToutesLesPermissions = (rôle: Role.ValueType, permissions: Array<Role.Policy>) =>
  permissions.every((permission) => rôle.aLaPermission(permission));
