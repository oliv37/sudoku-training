import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  PreloadAllModules,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withNavigationErrorHandler,
  withPreloading,
} from '@angular/router';
import {
  provideClientHydration,
  withEventReplay,
  withHttpTransferCacheOptions,
} from '@angular/platform-browser';
import { routes } from './app.routes';
import { reloadOnChunkLoadError } from './app-chunk-reload';
import { dataFileCacheInterceptor } from './data/data-file-cache';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      withPreloading(PreloadAllModules),
      withNavigationErrorHandler(reloadOnChunkLoadError),
    ),
    provideHttpClient(withInterceptors([dataFileCacheInterceptor])),
    provideClientHydration(
      withEventReplay(),
      // The dev server sends the exercise files with `no-cache`; the build does not.
      ...(isDevMode() ? [withHttpTransferCacheOptions({ includeNonCacheableRequests: true })] : []),
    ),
  ],
};
