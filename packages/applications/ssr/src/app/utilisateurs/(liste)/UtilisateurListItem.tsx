'use client';

import Badge from '@codegouvfr/react-dsfr/Badge';
import type { ButtonProps } from '@codegouvfr/react-dsfr/Button';
import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup';
import { useSearchParams } from 'next/navigation';
import { type FC, useState } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { DateTime } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import type { GestionnaireRéseau } from '@potentiel-domain/reseau';
import type { ConsulterUtilisateurReadModel } from '@potentiel-domain/utilisateur';
import { Option } from '@potentiel-libraries/monads';

import { FormattedDate } from '@/components/atoms/FormattedDate';
import { Link } from '@/components/atoms/LinkNoPrefetch';
import { ListItem } from '@/components/molecules/ListItem';
import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import { roleToLabel } from '@/utils/utilisateur/format-role';
import { getZoneLabel } from '../_helpers/getZoneLabel';
import { désactiverUtilisateurAction } from './désactiverUtilisateur.action';
import { RoleBadge } from './RoleBadge';
import { réactiverUtilisateurAction } from './réactiverUtilisateur.action';

export type UtilisateurActions = {
  actions: ('désactiver' | 'réactiver' | 'modifier')[];
};

export type UtilisateurListItemProps = {
  utilisateur: PlainType<ConsulterUtilisateurReadModel & UtilisateurActions>;
  gestionnaireRéseau: PlainType<
    Option.Type<GestionnaireRéseau.ConsulterGestionnaireRéseauReadModel>
  >;
};

export const UtilisateurListItem: FC<UtilisateurListItemProps> = ({
  utilisateur: {
    identifiantUtilisateur,
    rôle,
    région,
    zone,
    fonction,
    nomComplet,
    invitéLe,
    invitéPar,
    désactivé,
    actions,
  },
  gestionnaireRéseau,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const searchParams = useSearchParams();
  const actifSearchParam = searchParams.get('actif');

  const buttons: [ButtonProps, ...ButtonProps[]] = [
    {
      children: 'Contacter',
      iconId: 'fr-icon-mail-line',
      priority: 'secondary',
      linkProps: { href: `mailto:${identifiantUtilisateur.email}` },
    },
  ];

  if (actions.includes('désactiver')) {
    buttons.push({
      children: 'Désactiver',
      iconId: 'ri-user-forbid-line',
      priority: 'primary',
      onClick: () => setIsOpen(true),
      nativeButtonProps: {
        'aria-label': `Désactiver l'utilisateur ${identifiantUtilisateur.email}`,
      },
    });
  }
  if (actions.includes('réactiver')) {
    buttons.push({
      children: 'Réactiver',
      iconId: 'ri-user-follow-line',
      priority: 'primary',
      onClick: () => setIsOpen(true),
      nativeButtonProps: {
        'aria-label': `Réactiver l'utilisateur ${identifiantUtilisateur.email}`,
      },
    });
  }
  if (actions.includes('modifier')) {
    buttons.push({
      children: 'Modifier le rôle',
      iconId: 'ri-pencil-line',
      priority: 'secondary',
      linkProps: {
        href: Routes.Utilisateur.modifierRôle(identifiantUtilisateur.email),
        'aria-label': `Modifier le rôle de l'utilisateur ${identifiantUtilisateur.email}`,
      },
    });
  }

  return (
    <>
      <ListItem
        actions={
          <ButtonsGroup
            className="justify-center md:justify-end"
            buttonsSize="small"
            inlineLayoutWhen="always"
            buttons={buttons}
          />
        }
        heading={
          <div className="flex flex-col gap-2 md:max-w-[45%] max-w-full">
            <span className="font-bold">{identifiantUtilisateur.email}</span>
            <RoleBadge role={rôle.nom} />
          </div>
        }
        subtext={
          <p className="italic text-xs">
            Invité le <FormattedDate date={DateTime.bind(invitéLe).formatter()} /> par{' '}
            {invitéPar.email}
          </p>
        }
      >
        <div className="flex flex-row gap-2">
          {désactivé && (
            <Badge small noIcon severity="error">
              Inactif
            </Badge>
          )}
        </div>
        <ul className="mt-3 text-sm">
          <OptionalElement label="Région" value={région} render={renderText} />
          <OptionalElement
            label="Zone"
            value={zone}
            render={(zone) => renderText(getZoneLabel(zone))}
          />
          <OptionalElement label="Fonction" value={fonction} render={renderText} />
          <OptionalElement label="Nom Complet" value={nomComplet} render={renderText} />
          <OptionalElement
            label="Gestionnaire Réseau"
            value={gestionnaireRéseau}
            render={({ identifiantGestionnaireRéseau, raisonSociale }) => (
              <Link
                className="font-semibold capitalize"
                href={Routes.Gestionnaire.détail(identifiantGestionnaireRéseau.codeEIC)}
              >
                {raisonSociale}
              </Link>
            )}
          />
        </ul>
      </ListItem>
      {désactivé ? (
        <ModalWithForm
          id={`enable-user-${identifiantUtilisateur.email}`}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Réactiver un utilisateur"
          form={{
            id: 'enable-user-form',
            action: réactiverUtilisateurAction,
            omitMandatoryFieldsLegend: true,
            children: (
              <>
                <p className="mt-3">
                  Êtes-vous sûr de vouloir réactiver l'utilisateur{' '}
                  <b className="text-nowrap">{identifiantUtilisateur.email}</b>, ayant pour rôle{' '}
                  <b>{roleToLabel[rôle.nom]}</b> ?
                </p>
                <input
                  type={'hidden'}
                  value={identifiantUtilisateur.email}
                  name={'identifiantUtilisateurReactive'}
                />
                {actifSearchParam && <input type="hidden" value={actifSearchParam} name="actif" />}
              </>
            ),
          }}
        />
      ) : (
        <ModalWithForm
          id={`disable-user-${identifiantUtilisateur.email}`}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Désactiver un utilisateur"
          form={{
            id: 'disable-user-form',
            action: désactiverUtilisateurAction,
            omitMandatoryFieldsLegend: true,
            children: (
              <>
                <p className="mt-3">
                  Êtes-vous sûr de vouloir désactiver l'utilisateur{' '}
                  <b className="text-nowrap">{identifiantUtilisateur.email}</b>, ayant pour rôle{' '}
                  <b>{roleToLabel[rôle.nom]}</b> ?
                </p>
                <input
                  type={'hidden'}
                  value={identifiantUtilisateur.email}
                  name={'identifiantUtilisateurDesactive'}
                />
                {actifSearchParam && <input type="hidden" value={actifSearchParam} name="actif" />}
              </>
            ),
          }}
        />
      )}
    </>
  );
};

const renderText = (value: string | number) => (
  <span className="font-semibold capitalize">{value}</span>
);

const OptionalElement = <TType,>({
  label,
  value,
  render,
}: {
  label: string;
  value: Option.Type<TType>;
  render: (value: TType) => React.ReactNode;
}) =>
  Option.match(value)
    .some((value) => (
      <li key={label}>
        <span>
          {label} : {render(value)}
        </span>
      </li>
    ))
    .none(() => <></>);
