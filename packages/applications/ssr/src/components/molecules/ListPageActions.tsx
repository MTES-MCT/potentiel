import type { FrIconClassName, RiIconClassName } from '@codegouvfr/react-dsfr';
import clsx from 'clsx';

import { DownloadDocument } from '../atoms/form/document';
import { Link } from '../atoms/LinkNoPrefetch';

type LinkActionProps =
  | {
      label: string;
      href: string;
      type: 'link' | 'download-document';
      iconId?: FrIconClassName | RiIconClassName;
    }
  | {
      form: React.ReactNode;
      type: 'form';
      key: string;
    };

export type ListPageActionsProps = {
  actions: ReadonlyArray<LinkActionProps>;
};

export const ListPageActions = ({ actions }: ListPageActionsProps) => (
  <div className="mb-4 flex flex-col">
    {actions.map((action) =>
      action.type === 'form' ? (
        <div key={action.key}>{action.form}</div>
      ) : action.type === 'download-document' ? (
        <DownloadDocument key={action.href} format="pdf" label={action.label} url={action.href} />
      ) : (
        <Link
          key={action.href}
          href={action.href}
          className={clsx(
            `w-fit fr-link fr-link--icon-right ${action.iconId} ${actions.length === 1 && 'mb-6'}`,
          )}
        >
          {action.label}
        </Link>
      ),
    )}
  </div>
);
