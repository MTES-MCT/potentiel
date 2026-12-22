import { HeaderQuickAccessItem } from '@codegouvfr/react-dsfr/Header';
import Badge from '@mui/material/Badge';
import clsx from 'clsx';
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

    return (
      <Badge badgeContent={nombreTâches} max={99} color="primary" overlap="circular">
        <HeaderQuickAccessItem
          quickAccessItem={{
            iconId: nombreTâches === 0 ? 'ri-mail-check-line' : 'fr-icon-list-ordered',
            linkProps: {
              href: Routes.Tache.lister,
              prefetch: false,
            },
            text: <div className="mr-4">Tâches</div>,
          }}
        />
      </Badge>
    );
  }

  const nombreNotificationsNonLues =
    await mediator.send<Notification.ConsulterNombreNotificationsQuery>({
      type: 'Notification.Query.ConsulterNombreNotifications',
      data: { identifiantUtilisateur: utilisateur.identifiantUtilisateur.email, estLue: false },
    });

  return (
    <Badge
      badgeContent={nombreNotificationsNonLues}
      max={99}
      showZero={false}
      color="primary"
      overlap="circular"
    >
      <HeaderQuickAccessItem
        quickAccessItem={{
          iconId: nombreNotificationsNonLues === 0 ? 'ri-mail-check-line' : 'ri-mail-unread-line',
          linkProps: {
            href: Routes.Notification.lister({ estLue: 'false' }),
            prefetch: false,
          },
          text: (
            <div className={clsx({ 'mr-5': nombreNotificationsNonLues > 0 })}>Notifications</div>
          ),
        }}
      />
    </Badge>
  );
}
