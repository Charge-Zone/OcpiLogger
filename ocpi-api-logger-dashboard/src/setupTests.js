import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// The mock API layer adds a small artificial delay (see src/utils/api.js) to
// exercise loading states, so give async queries (findBy/waitFor) more room
// than the 1000ms default before timing out.
configure({ asyncUtilTimeout: 4000 });

// jsdom does not implement the Clipboard API — provide a mock so components
// that call navigator.clipboard.writeText don't throw during tests.
if (!navigator.clipboard) {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    configurable: true,
  });
}
