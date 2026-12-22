import { withFilters } from '../_helpers/withFilters.js';

type ListerFilters = {
  estLue?: 'true' | 'false';
};

export const lister = withFilters<ListerFilters>('/notifications');
