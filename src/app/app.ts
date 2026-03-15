import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <div class="min-h-screen flex flex-col bg-background-light text-text-main font-display">
      <header class="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-light bg-surface px-6 lg:px-10 py-4 sticky top-0 z-50 shadow-sm">
        <div class="flex items-center gap-4 text-primary">
          <div class="size-6 flex items-center justify-center">
            <span class="material-symbols-outlined text-3xl">medical_services</span>
          </div>
          <h2 class="text-text-main text-xl font-bold leading-tight tracking-tight">Atomy Clinical Matcher</h2>
        </div>
        <div class="flex items-center gap-4">
          <button class="flex items-center justify-center p-2 rounded-full hover:bg-slate-100 transition-colors text-text-muted">
            <span class="material-symbols-outlined">shopping_cart</span>
          </button>
          <button class="flex items-center justify-center p-2 rounded-full hover:bg-slate-100 transition-colors text-text-muted">
            <span class="material-symbols-outlined">account_circle</span>
          </button>
        </div>
      </header>
      <router-outlet></router-outlet>
    </div>
  `
})
export class App {}
