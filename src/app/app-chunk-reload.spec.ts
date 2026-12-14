import { isChunkLoadError } from './app-chunk-reload';

describe('chunk reload', () => {
  it('recognizes a missing chunk in Chrome, Firefox and Safari', () => {
    const messages = [
      'Failed to fetch dynamically imported module: https://example.org/chunk-ABC.js',
      'error loading dynamically imported module: https://example.org/chunk-ABC.js',
      'Importing a module script failed.',
    ];
    for (const message of messages) {
      expect(isChunkLoadError(new TypeError(message))).toBe(true);
    }
  });

  it('ignores the other errors', () => {
    expect(isChunkLoadError(new Error('Cannot match any routes'))).toBe(false);
    expect(isChunkLoadError('Failed to fetch dynamically imported module')).toBe(false);
  });
});
