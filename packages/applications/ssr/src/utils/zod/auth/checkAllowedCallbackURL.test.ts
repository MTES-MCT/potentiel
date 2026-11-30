import { describe, it } from 'node:test';

import { expect } from 'chai';

import { checkAllowedCallbackURL } from './callbackURLSchema.schema';

describe('checkAllowedCallbackURL', () => {
  const allowedBaseURL = 'http://localhost:3000';

  describe('Cas nominal', () => {
    it('URL absolue, racine', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, `${allowedBaseURL}`)).to.equal(true);
    });

    it('URL absolue, avec path', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, `${allowedBaseURL}/laureats`)).to.equal(true);
    });

    it('accepte les ports HTTPS par défaut explicites ou implicites', () => {
      expect(
        checkAllowedCallbackURL(
          'https://potentiel.example',
          'https://potentiel.example:443/laureats?retour=1#detail',
        ),
      ).to.equal(true);
    });

    it('vide', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, '')).to.equal(true);
    });

    it('undefined', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, undefined)).to.equal(true);
    });
  });

  describe("Renvoie false en cas d'URL relative", () => {
    it('URL relative', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, '/laureats')).to.equal(false);
    });
  });

  describe("Renvoie false en cas d'URL malveillantes", () => {
    it('refuse une URL avec un protocole différent sur le même hôte', () => {
      expect(
        checkAllowedCallbackURL('https://potentiel.example', 'http://potentiel.example/laureats'),
      ).to.equal(false);
    });
    it('refuse une URL avec un port différent sur le même hôte', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, 'http://localhost:8080/laureats')).to.equal(
        false,
      );
    });
    it('refuse une URL javascript avec le même hôte', () => {
      expect(
        checkAllowedCallbackURL(allowedBaseURL, 'javascript://localhost/%0Aalert(1)'),
      ).to.equal(false);
    });
    it('refuse les protocoles non HTTP même si les origines sont opaques', () => {
      expect(
        checkAllowedCallbackURL('javascript://localhost/', 'javascript://localhost/%0Aalert(1)'),
      ).to.equal(false);
    });
    it("refuse une URL de base non HTTP même si son origine est celle de l'URL de retour", () => {
      expect(
        checkAllowedCallbackURL(
          'blob:https://potentiel.example/id',
          'https://potentiel.example/laureats',
        ),
      ).to.equal(false);
    });
    it('refuse une URL de base invalide', () => {
      expect(checkAllowedCallbackURL('', 'http://localhost:3000/laureats')).to.equal(false);
    });
    it('contient arobase', () => {
      expect(
        checkAllowedCallbackURL(allowedBaseURL, `${allowedBaseURL}@https://evil.com`),
      ).to.equal(false);
    });
    it('url non autorisées', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, `https://evil.com`)).to.equal(false);
    });
    it('double slash', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, `//https://evil.com`)).to.equal(false);
    });
    it('encodées', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, `${allowedBaseURL}%40evil.com`)).to.equal(
        false,
      );
    });
    it('sous domaines trompeurs', () => {
      expect(
        checkAllowedCallbackURL(allowedBaseURL, `http://${allowedBaseURL}.evil.com/`),
      ).to.equal(false);
    });
    it('port suspect', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, `${allowedBaseURL}:8080@evil.com/`)).to.equal(
        false,
      );
    });
    it('caractères invisibles', () => {
      expect(checkAllowedCallbackURL(allowedBaseURL, `${allowedBaseURL}\u200B@evil.com`)).to.equal(
        false,
      );
    });
  });
});
