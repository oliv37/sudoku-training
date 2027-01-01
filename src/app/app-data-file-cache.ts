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
  intercept(request: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
    if (!isDataFileRequest(request)) {
      return next(request);
    }
    const url = request.urlWithParams;
    const cachedResponse = this.responses.get(url);
    if (cachedResponse !== undefined) {
      return cachedResponse;
    }
    const response = next(request).pipe(
      tap({ error: () => this.responses.delete(url) }),
      shareReplay(1),
    );
    this.responses.set(url, response);
    return response;
  }

  /** Browser only (`afterNextRender`): during prerender, the file would be copied into the page. */
  preloadFile(url: string): void {
    if (!isDataFileUrl(url)) {
      throw new Error(`Not a data file: ${url}`);
    }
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
) => inject(DataFileCache).intercept(request, next);

function isDataFileRequest(request: HttpRequest<unknown>): boolean {
  return request.method === 'GET' && isDataFileUrl(request.url);
}

function isDataFileUrl(url: string): boolean {
  return url.startsWith(DATA_FILE_PATH);
}
