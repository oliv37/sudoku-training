import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationError } from '@angular/router';

const CHUNK_LOAD_ERROR_MESSAGES = [
  'Failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'Importing a module script failed',
];
const RELOADED_URL_KEY = 'chunk-reloaded-url';

export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  return CHUNK_LOAD_ERROR_MESSAGES.some((message) => error.message.includes(message));
}

/** The same URL failing again right after its reload: the chunk is really missing, no loop. */
export function reloadOnChunkLoadError(navigationError: NavigationError): void {
  if (!isPlatformBrowser(inject(PLATFORM_ID)) || !isChunkLoadError(navigationError.error)) {
    return;
  }
  const url = navigationError.url;
  if (sessionStorage.getItem(RELOADED_URL_KEY) === url) {
    sessionStorage.removeItem(RELOADED_URL_KEY);
    return;
  }
  sessionStorage.setItem(RELOADED_URL_KEY, url);
  location.assign(url);
}
