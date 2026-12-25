import { setupServer } from 'msw/node';
import { createHandlers } from './handlers';

/** The mock API for tests. setup.ts swaps in a fresh database before every test. */
export const server = setupServer(...createHandlers());
