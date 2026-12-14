import { Service, inject } from '@angular/core';
import {
  HttpClient,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { Observable, shareReplay, tap } from 'rxjs';

/** The data files of `public/data/`, served at this path. */
const DATA_FILE_PATH = '/data/';

/** The responses of the data files, kept for the whole visit. */
@Service()
export class DataFileCache {
  private readonly responses = new Map<string, Observable<HttpEvent<unknown>>>();
  private readonly httpClient = inject(HttpClient);

  /** Shared while in flight, then replayed at once; forgotten on error, so the next request retries. */
  getResponse(
    url: string,
    send: () => Observable<HttpEvent<unknown>>,
  ): Observable<HttpEvent<unknown>> {
    const cachedResponse = this.responses.get(url);
    if (cachedResponse !== undefined) {
      return cachedResponse;
    }
    const response = send().pipe(tap({ error: () => this.responses.delete(url) }), shareReplay(1));
    this.responses.set(url, response);
    return response;
  }

  /** Browser only (`afterNextRender`): during prerender, the file would be copied into the page. */
  preloadFile(url: string): void {
    if (this.responses.has(url)) {
      return;
    }
    this.httpClient.get(url).subscribe({ error: () => undefined });
  }
}

/** A file read from the prerendered page by `httpResource` sends no request, so it is not kept. */
export const dataFileCacheInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  if (!isDataFileRequest(request)) {
    return next(request);
  }
  return inject(DataFileCache).getResponse(request.urlWithParams, () => next(request));
};

function isDataFileRequest(request: HttpRequest<unknown>): boolean {
  return request.method === 'GET' && request.url.startsWith(DATA_FILE_PATH);
}
