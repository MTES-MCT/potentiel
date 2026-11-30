import type { DateTime } from '@potentiel-domain/common';

import { FormattedDate } from '@/components/atoms/FormattedDate';
import { Heading6 } from '@/components/atoms/headings';
import { Link } from '@/components/atoms/LinkNoPrefetch';

export type NouveautésDétailsProps = {
  nouveautés: Array<{
    title: string;
    content?: string;
    date?: DateTime.RawType;
    link?: {
      href: string;
      external: boolean;
    };
  }>;
};

export const NouveautésDétails = ({ nouveautés }: NouveautésDétailsProps) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
    {nouveautés.length === 0 ? (
      <div>Aucune nouveauté à afficher</div>
    ) : (
      nouveautés.map(({ title, content, date, link }) => {
        return link ? (
          <Link
            href={link.href}
            {...(link.external && {
              target: '_blank',
              rel: 'noopener noreferrer',
            })}
            aria-label={`Voir l'article "${title}"${link.external ? ' dans un nouvel onglet' : ''}`}
            className="nouveaute-link block h-full no-underline fr-background-contrast--blue-france"
            key={date}
          >
            <article
              className="relative flex h-full flex-col border border-dsfr-background-default-grey-active px-6 pt-4 pb-3
      hover:bg-dsfr-background-default-grey-hover transition-colors"
            >
              {date && <FormattedDate date={date} className="text-xs mb-1" />}
              <Heading6 as="h3">{title}</Heading6>
              <p className="text-sm mt-2">{content}</p>
            </article>
          </Link>
        ) : (
          <article
            className="flex h-full flex-col border border-dsfr-background-default-grey-active px-6 pt-4 pb-3"
            key={date}
          >
            {date && <FormattedDate date={date} className="text-xs mb-1" />}
            <Heading6 as="h3">{title}</Heading6>
            <p className="text-sm mt-2">{content}</p>
          </article>
        );
      })
    )}
  </div>
);
