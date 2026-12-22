import { match } from 'ts-pattern';

import { Routes } from '@potentiel-applications/routes';
import type { Lauréat } from '@potentiel-domain/projet';
import type { Role } from '@potentiel-domain/utilisateur';

import type { DossierEtapeAction } from '../../../(dossier-de-raccordement)/components';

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

  if (rôle.aLaPermission(getPermissionModifierRéférence(étatDossier))) {
    actions.push({
      label: 'Corriger la référence du dossier',
      href: Routes.Raccordement.corrigerRéférenceDossier(
        dossier.identifiantProjet.formatter(),
        dossier.référence.formatter(),
      ),
    });
  }

  if (rôle.aLaPermission(getPermissionModifierDCR(étatDossier))) {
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

const getPermissionModifierRéférence = (étatDossier: ÉtatDossierProps): Role.Policy =>
  match(étatDossier)
    .returnType<Role.Policy>()
    .with(
      { dossierEnService: true },
      () => 'raccordement.référence-dossier.modifier-après-mise-en-service',
    )
    .with({ projetAchevé: true }, () => 'raccordement.référence-dossier.modifier-après-achèvement')
    .otherwise(() => 'raccordement.référence-dossier.modifier');

// les restrictions après mise en service / achèvement ne s'appliquent qu'à une DCR complète
const getPermissionModifierDCR = (étatDossier: ÉtatDossierProps): Role.Policy =>
  match(étatDossier)
    .returnType<Role.Policy>()
    .with(
      { dossierAvecDCRComplète: true, dossierEnService: true },
      () => 'raccordement.demande-complète-raccordement.modifier-après-mise-en-service',
    )
    .with(
      { dossierAvecDCRComplète: true, projetAchevé: true },
      () => 'raccordement.demande-complète-raccordement.modifier-après-achèvement',
    )
    .otherwise(() => 'raccordement.demande-complète-raccordement.modifier');
