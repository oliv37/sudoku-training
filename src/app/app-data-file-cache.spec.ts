import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  httpResource,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { DataFileCache, dataFileCacheInterceptor } from './app-data-file-cache';

const DATA_FILE_URL = '/data/exercises-2026-01-01-1.json';
const DATA_FILE_CONTENT = { date: '2026-01-01' };

@Component({
  selector: 'app-data-file-reader',
  template: `{{ dataFile.value()?.date }}`,
})
class DataFileReader {
  protected readonly dataFile = httpResource<{ date: string }>(() => DATA_FILE_URL);
}

describe('dataFileCacheInterceptor', () => {
  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([dataFileCacheInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    httpClient = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  async function loadDataFile(): Promise<void> {
    const response = firstValueFrom(httpClient.get(DATA_FILE_URL));
    httpTesting.expectOne(DATA_FILE_URL).flush(DATA_FILE_CONTENT);
    await response;
  }

  it('sends a data file request only once', async () => {
    await loadDataFile();

    const cachedContent = await firstValueFrom(httpClient.get(DATA_FILE_URL));

    expect(cachedContent).toEqual(DATA_FILE_CONTENT);
    httpTesting.expectNone(DATA_FILE_URL);
  });

  it('shares a data file request still in flight', async () => {
    const firstResponse = firstValueFrom(httpClient.get(DATA_FILE_URL));
    const secondResponse = firstValueFrom(httpClient.get(DATA_FILE_URL));

    httpTesting.expectOne(DATA_FILE_URL).flush(DATA_FILE_CONTENT);

    expect(await firstResponse).toEqual(DATA_FILE_CONTENT);
    expect(await secondResponse).toEqual(DATA_FILE_CONTENT);
  });

  it('sends a data file request again after an error', async () => {
    const failedResponse = firstValueFrom(httpClient.get(DATA_FILE_URL));
    httpTesting.expectOne(DATA_FILE_URL).flush(null, { status: 500, statusText: 'Server Error' });
    await expect(failedResponse).rejects.toThrow();

    await loadDataFile();
  });

  it('does not keep the other requests', async () => {
    const otherUrl = '/other/file.json';
    for (let requestNumber = 1; requestNumber <= 2; requestNumber++) {
      const response = firstValueFrom(httpClient.get(otherUrl));
      httpTesting.expectOne(otherUrl).flush({});
      await response;
    }
  });

  it('preloads a data file for the next request', async () => {
    TestBed.inject(DataFileCache).preloadFile(DATA_FILE_URL);
    httpTesting.expectOne(DATA_FILE_URL).flush(DATA_FILE_CONTENT);

    const cachedContent = await firstValueFrom(httpClient.get(DATA_FILE_URL));

    expect(cachedContent).toEqual(DATA_FILE_CONTENT);
  });

  it('does not preload a data file already loaded', async () => {
    await loadDataFile();

    TestBed.inject(DataFileCache).preloadFile(DATA_FILE_URL);

    httpTesting.expectNone(DATA_FILE_URL);
  });

  it('preloads a data file again after a failed preload', () => {
    const dataFileCache = TestBed.inject(DataFileCache);
    dataFileCache.preloadFile(DATA_FILE_URL);
    httpTesting.expectOne(DATA_FILE_URL).flush(null, { status: 500, statusText: 'Server Error' });

    dataFileCache.preloadFile(DATA_FILE_URL);

    httpTesting.expectOne(DATA_FILE_URL).flush(DATA_FILE_CONTENT);
  });

  it('refuses to preload a file outside the data files', () => {
    const otherUrl = '/other/file.json';

    expect(() => TestBed.inject(DataFileCache).preloadFile(otherUrl)).toThrow();
    httpTesting.expectNone(otherUrl);
  });

  it('gives a data file already loaded to a new httpResource', async () => {
    await loadDataFile();

    const fixture = TestBed.createComponent(DataFileReader);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toBe(DATA_FILE_CONTENT.date);
    httpTesting.expectNone(DATA_FILE_URL);
  });
});
