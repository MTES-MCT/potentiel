import type { Hook } from '@oclif/core';
import dotenv from 'dotenv';

import { setupLogger } from '../helpers/setupLogger.js';

const hook: Hook<'init'> = async ({ argv, id }) => {
  dotenv.config({ quiet: true });
  setupLogger({ defaultMeta: { application: 'cli', argv, command: id }, service: id });
};

export default hook;
