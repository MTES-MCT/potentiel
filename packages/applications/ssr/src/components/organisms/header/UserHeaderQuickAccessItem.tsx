import { HeaderQuickAccessItem } from '@codegouvfr/react-dsfr/Header';
import Badge from '@mui/material/Badge';
import { mediator } from 'mediateur';
import { headers } from 'next/headers';

import { Routes } from '@potentiel-applications/routes';
import { mapToPlainObject } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';
import type { Lauréat } from '@potentiel-domain/projet';
import type { Utilisateur } from '@potentiel-domain/utilisateur';

import { getSessionUser } from '@/auth/getSessionUser';
import { ImpersonateDropDown } from './ImpersonateDropDown';

export async function UserHeaderQuickAccessItem() {
  const utilisateur = await getSessionUser({ headers: await headers() });

  if (utilisateur) {
    return (
      <>
        <InboxHeaderQuickAccessItem utilisateur={utilisateur} />
        {(utilisateur.isImpersonated || utilisateur.rôle.estAdmin()) &&
        process.env.APPLICATION_STAGE !== 'production' &&
        process.env.APPLICATION_STAGE !== 'demo' ? (
          <ImpersonateDropDown utilisateur={mapToPlainObject(utilisateur)} />
        ) : utilisateur.accountUrl ? (
          <HeaderQuickAccessItem
            quickAccessItem={{
              iconId: 'ri-user-line',
              linkProps: {
                href: utilisateur.accountUrl,
              },
              text: utilisateur.nom || utilisateur.identifiantUtilisateur.email,
            }}
          />
        ) : (
          <HeaderQuickAccessItem
            quickAccessItem={{
              iconId: 'ri-user-line',
              buttonProps: {
                disabled: true,
              },
              text: utilisateur.nom || utilisateur.identifiantUtilisateur.email,
            }}
          />
        )}

        <HeaderQuickAccessItem
          quickAccessItem={{
            iconId: 'ri-logout-box-line',
            linkProps: {
              href: Routes.Auth.signOut(),
              prefetch: false,
            },
            text: 'Me déconnecter',
          }}
        />
      </>
    );
  }

  return (
    <>
      <HeaderQuickAccessItem
        quickAccessItem={{
          iconId: 'ri-account-circle-line',
          linkProps: {
            href: Routes.Auth.signUp(),
            prefetch: false,
          },
          text: "M'inscrire",
        }}
      />
      <HeaderQuickAccessItem
        quickAccessItem={{
          iconId: 'ri-lock-line',
          linkProps: {
            href: Routes.Auth.signIn(),
            prefetch: false,
          },
          text: "M'identifier",
        }}
      />
    </>
  );
}

async function InboxHeaderQuickAccessItem({ utilisateur }: { utilisateur: Utilisateur.ValueType }) {
  if (!utilisateur.estPorteur() && !utilisateur.rôle.aLaPermission('notification.lister')) {
    return null;
  }

  if (utilisateur.estPorteur()) {
    const { nombreTâches } = await mediator.send<Lauréat.Tâche.ConsulterNombreTâchesQuery>({
      type: 'Tâche.Query.ConsulterNombreTâches',
      data: {
        email: utilisateur.identifiantUtilisateur.email,
      },
    });

    const nombre = 0;

    return nombre === 0 ? (
      <HeaderQuickAccessItem
        quickAccessItem={{
          iconId: 'ri-mail-check-line',
          buttonProps: {
            disabled: true,
            'aria-disabled': true,
          },
          text: 'Tâches',
        }}
      />
    ) : (
      <Badge badgeContent={nombreTâches} max={99} color="primary" overlap="circular">
        <HeaderQuickAccessItem
          quickAccessItem={{
            iconId: 'fr-icon-list-ordered',
            linkProps: {
              href: Routes.Tache.lister,
              prefetch: false,
            },
            text: <div className="mr-3">Tâches</div>,
          }}
        />
      </Badge>
    );
  }

  const notifications = await mediator.send<Notification.ListerNotificationsQuery>({
    type: 'Notification.Query.ListerNotifications',
    data: { identifiantUtilisateur: utilisateur.identifiantUtilisateur.email },
  });

  const nombre = 0;

  return nombre === 0 ? (
    <HeaderQuickAccessItem
      quickAccessItem={{
        iconId: 'ri-mail-check-line',
        buttonProps: {
          disabled: true,
          'aria-disabled': true,
        },
        text: 'Tâches',
      }}
    />
  ) : (
    <Badge badgeContent={nombreTâches} max={99} color="primary" overlap="circular">
      <HeaderQuickAccessItem
        quickAccessItem={{
          iconId: 'fr-icon-list-ordered',
          linkProps: {
            href: Routes.Tache.lister,
            prefetch: false,
          },
          text: <div className="mr-3">Tâches</div>,
        }}
      />
    </Badge>
  );
}
