import { Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, NgOptimizedImage],
  template: `
    <header class="flex h-(--header-height) w-full items-center px-4">
      <a
        routerLink="/"
        aria-label="Sudoku Training, home"
        class="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-chain"
      >
        <img ngSrc="sudoku-training-logo.svg" width="32" height="32" alt="" priority />
        <span class="flex gap-[0.3em] font-display text-xl font-extrabold tracking-wider uppercase">
          <span class="text-navy">Sudoku</span><span class="text-hyp">Training</span>
        </span>
      </a>
    </header>
    <main>
      <h1 class="sr-only">Sudoku Training</h1>
      <router-outlet />
    </main>
  `,
})
export class App {}
