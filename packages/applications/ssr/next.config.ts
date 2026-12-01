import { resolve } from 'node:path';

import type { NextConfig } from 'next';

import { fileSizeLimitInMegaBytes } from '@/utils/zod/blob/cannotExceedSize';

const maxFileSize = `${fileSizeLimitInMegaBytes}mb`;

const nextConfig: NextConfig = {
  experimental: {
    proxyClientMaxBodySize: maxFileSize,
    serverActions: {
      bodySizeLimit: maxFileSize,
    },
  },
  poweredByHeader: false,
  turbopack: {
    root: resolve(__dirname, '../../..'),
  },
  serverExternalPackages: [
    '@potentiel-domain/common',
    '@potentiel-domain/core',
    '@potentiel-domain/periode',
    '@potentiel-applications/api',
    '@potentiel-applications/api-documentation',
    '@potentiel-applications/bootstrap',
    '@potentiel-applications/document-builder',
    '@potentiel-applications/notifications-email',
    '@potentiel-applications/request-context',
    '@potentiel-applications/routes',
    '@potentiel-domain/appel-offre',
    '@potentiel-domain/entity',
    '@potentiel-domain/nouveautes',
    '@potentiel-domain/projet',
    '@potentiel-domain/reseau',
    '@potentiel-domain/statistiques-utilisation',
    '@potentiel-domain/utilisateur',
    '@potentiel-infrastructure/dn-api-client',
    '@potentiel-infrastructure/filigrane-facile-client',
    '@potentiel-infrastructure/geo-api-client',
    '@potentiel-libraries/csv',
    '@potentiel-libraries/iso8601-datetime',
    '@potentiel-libraries/monads',
    '@potentiel-libraries/monitoring',
    '@potentiel-libraries/schema',
    'mediateur',
    'pg-format',
  ],
  async redirects() {
    return [
      // Redirection pour les anciens chemins d'accès aux garanties financières
      // à supprimer ~octobre 2026
      {
        source: '/laureats/:identifiant/garanties-financieres/depot:soumettre',
        destination: '/laureats/:identifiant/garanties-financieres/depot/soumettre',
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Referrer-Policy',
            value: 'strict-origin',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
