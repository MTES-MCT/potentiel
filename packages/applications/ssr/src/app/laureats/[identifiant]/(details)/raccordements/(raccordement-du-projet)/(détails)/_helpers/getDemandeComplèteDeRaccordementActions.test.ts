import { describe, it } from 'node:test';

import { expect } from 'chai';

import { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';
import { Role } from '@potentiel-domain/utilisateur';

import {
  type GetDemandeComplèteDeRaccordementActionsProps,
  getDemandeComplèteDeRaccordementActions,
} from './getDemandeComplèteDeRaccordementActions';

const dossier = {
  identifiantProjet: IdentifiantProjet.convertirEnValueType('PPE2 - Eolien#1##23'),
  référence:
    Lauréat.Raccordement.RéférenceDossierRaccordement.convertirEnValueType('OUE-RP-2022-000033'),
} as Lauréat.Raccordement.ConsulterDossierRaccordementReadModel;

const actionsLabel = {
  corrigerRéférenceDossier: 'Corriger la référence du dossier',
  modifierDCR: 'Modifier',
};

type GetActionLabelProps = Omit<GetDemandeComplèteDeRaccordementActionsProps, 'dossier'>;

const getActionLabel = (props: GetActionLabelProps) =>
  getDemandeComplèteDeRaccordementActions({ ...props, dossier }).map(({ label }) => label);

describe('getDemandeComplèteDeRaccordementActions', () => {
  describe('DCR complète, dossier non en service, projet non achevé', () => {
    const état = { dossierAvecDCRComplète: true, dossierEnService: false, projetAchevé: false };

    it('PP / DREAL - Doit proposer de corriger la référence et de modifier la DCR au porteur', () => {
      expect(getActionLabel({ rôle: Role.porteur, ...état })).to.deep.equal([
        actionsLabel.corrigerRéférenceDossier,
        actionsLabel.modifierDCR,
      ]);
      expect(getActionLabel({ rôle: Role.dreal, ...état })).to.deep.equal([
        actionsLabel.corrigerRéférenceDossier,
        actionsLabel.modifierDCR,
      ]);
    });

    it('GRD - Doit proposer uniquement de corriger la référence', () => {
      expect(getActionLabel({ rôle: Role.grd, ...état })).to.deep.equal([
        actionsLabel.corrigerRéférenceDossier,
      ]);
    });
  });

  describe('DCR incomplète, dossier en service', () => {
    const état = { dossierAvecDCRComplète: false, dossierEnService: true, projetAchevé: false };

    it('PP / DREAL - Doit proposer uniquement de modifier la DCR', () => {
      expect(getActionLabel({ rôle: Role.porteur, ...état })).to.deep.equal([
        actionsLabel.modifierDCR,
      ]);
      expect(getActionLabel({ rôle: Role.dreal, ...état })).to.deep.equal([
        actionsLabel.modifierDCR,
      ]);
    });

    it("DGEC - Doit proposer de corriger la référence et de modifier la DCR à l'admin", () => {
      expect(getActionLabel({ rôle: Role.dgec, ...état })).to.deep.equal([
        actionsLabel.corrigerRéférenceDossier,
        actionsLabel.modifierDCR,
      ]);
    });
  });

  describe('DCR incomplète, projet achevé', () => {
    const état = { dossierAvecDCRComplète: false, dossierEnService: false, projetAchevé: true };

    it('PP / DREAL - Doit proposer uniquement de modifier la DCR', () => {
      expect(getActionLabel({ rôle: Role.porteur, ...état })).to.deep.equal([
        actionsLabel.modifierDCR,
      ]);
      expect(getActionLabel({ rôle: Role.dreal, ...état })).to.deep.equal([
        actionsLabel.modifierDCR,
      ]);
    });

    it('DGEC - Doit proposer de corriger la référence et de modifier la DCR', () => {
      expect(getActionLabel({ rôle: Role.admin, ...état })).to.deep.equal([
        actionsLabel.corrigerRéférenceDossier,
        actionsLabel.modifierDCR,
      ]);
    });

    it('GRD - Ne doit rien proposer', () => {
      expect(getActionLabel({ rôle: Role.grd, ...état })).to.deep.equal([]);
    });
  });

  describe('DCR incomplète, dossier en service et projet achevé', () => {
    const état = { dossierAvecDCRComplète: false, dossierEnService: true, projetAchevé: true };

    it('Doit proposer uniquement de modifier la DCR au porteur', () => {
      expect(getActionLabel({ rôle: Role.porteur, ...état })).to.deep.equal([
        actionsLabel.modifierDCR,
      ]);
    });
  });

  describe('DCR complète, dossier en service', () => {
    const état = { dossierAvecDCRComplète: true, dossierEnService: true, projetAchevé: false };

    it('PP / DREAL - Ne doit rien proposer', () => {
      expect(getActionLabel({ rôle: Role.porteur, ...état })).to.deep.equal([]);
      expect(getActionLabel({ rôle: Role.dreal, ...état })).to.deep.equal([]);
    });

    it("DGEC - Doit proposer de corriger la référence et de modifier la DCR à l'admin", () => {
      expect(getActionLabel({ rôle: Role.admin, ...état })).to.deep.equal([
        actionsLabel.corrigerRéférenceDossier,
        actionsLabel.modifierDCR,
      ]);
    });
  });

  describe('DCR complète, projet achevé', () => {
    const état = { dossierAvecDCRComplète: true, dossierEnService: false, projetAchevé: true };

    it('PP / DREAL - Ne doit rien proposer', () => {
      expect(getActionLabel({ rôle: Role.porteur, ...état })).to.deep.equal([]);
      expect(getActionLabel({ rôle: Role.dreal, ...état })).to.deep.equal([]);
    });

    it('DGEC - Doit proposer de corriger la référence et de modifier la DCR', () => {
      expect(getActionLabel({ rôle: Role.admin, ...état })).to.deep.equal([
        actionsLabel.corrigerRéférenceDossier,
        actionsLabel.modifierDCR,
      ]);
    });
  });
});
