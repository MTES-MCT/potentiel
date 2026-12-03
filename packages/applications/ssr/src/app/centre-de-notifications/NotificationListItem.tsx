import type { FC } from 'react';

import type { PlainType } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';

export type NotificationListItemProps = PlainType<
  Notification.ListerNotificationsReadModel['items'][number]
>;

export const NotificationListItem: FC<NotificationListItemProps> = ({
  identifiantProjet,
  typeNotification,
}) => {
  return <>Coucou</>;
  // return (
  //   <ListItem
  //     // miseÀJourLe={DateTime.bind(miseÀJourLe).formatter()}
  //     heading={
  //       <ProjectListItemHeading
  //         prefix="À faire pour le projet"
  //         identifiantProjet={IdentifiantProjet.bind(identifiantProjet)}
  //         nomProjet={'coucou'}
  //       />
  //     }
  //     actions={
  //       <Button
  //         linkProps={{
  //           href: descriptionNotification.lien,
  //           'aria-label': descriptionNotification.ariaLabel,
  //         }}
  //       >
  //         {descriptionNotification.action}
  //       </Button>
  //     }
  //   >
  //     <div className="text-lg font-bold">{descriptionNotification.titre}</div>
  //     <p className="m-0 text-sm">{descriptionNotification.description}</p>
  //   </ListItem>
  // );
};
