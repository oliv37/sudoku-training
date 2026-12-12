import { Component } from '@angular/core';

@Component({
  selector: 'app-not-found-page',
  host: {
    class:
      'flex h-[calc(100dvh-var(--header-height))] items-center justify-center px-4 pb-[20dvh] text-center',
  },
  template: `<h2 class="font-display text-4xl font-bold md:text-6xl">Page not found</h2>`,
})
export class NotFoundPage {}
