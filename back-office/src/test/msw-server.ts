import { setupServer } from 'msw/node';

// MSW server instance - starts with NO handlers
// Each test must explicitly mock the endpoints it needs
// Unmocked requests will throw an error (onUnhandledRequest: 'error')
export const server = setupServer();
