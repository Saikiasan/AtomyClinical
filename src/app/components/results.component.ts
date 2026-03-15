import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClinicalService } from '../services/clinical.service';
import { DeepDiveModalComponent } from './deep-dive-modal.component';

@Component({
  selector: 'app-results',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DeepDiveModalComponent],
  template: `
    <main class="flex h-full grow flex-col pb-12 w-full">
      <div class="w-full bg-primary/10 border-b border-primary/20">
        <div class="max-w-7xl mx-auto px-6 lg:px-10 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="mt-1 p-2 bg-primary/20 rounded-full text-primary shrink-0">
              <span class="material-symbols-outlined">analytics</span>
            </div>
            <div>
              <h1 class="text-xl md:text-2xl font-bold leading-tight mb-1">Diagnostic Summary</h1>
              <p class="text-text-muted text-sm md:text-base font-medium">{{ clinicalService.analysisResult()?.summary }}</p>
            </div>
          </div>
          <button class="flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent transition-colors px-4 py-2 rounded-lg hover:bg-primary/5" routerLink="/">
            <span class="material-symbols-outlined text-[20px]">edit_document</span>
            Edit Input
          </button>
        </div>
      </div>

      @if (clinicalService.analysisResult()?.potentialCauses?.length) {
        <div class="max-w-7xl mx-auto w-full px-6 lg:px-10 pt-6">
          <div class="bg-warning/10 border border-warning/20 rounded-xl p-5 flex gap-4 items-start">
            <span class="material-symbols-outlined text-warning shrink-0 mt-0.5">lightbulb</span>
            <div>
              <h3 class="text-sm font-bold text-text-main uppercase tracking-wider mb-2">Potential Underlying Causes & Nutritional Needs</h3>
              <ul class="list-disc list-inside text-text-main space-y-1">
                @for (cause of clinicalService.analysisResult()?.potentialCauses; track cause) {
                  <li>{{ cause }}</li>
                }
              </ul>
            </div>
          </div>
        </div>
      }

      <div class="max-w-7xl mx-auto w-full px-6 lg:px-10 pt-8">
        <div class="flex justify-between items-end mb-6">
          <div>
            <h2 class="text-lg font-bold text-text-main">Recommended Products</h2>
            <p class="text-sm text-text-muted mt-1">AI-scored matches based on clinical efficacy</p>
          </div>
          <div class="hidden sm:flex items-center gap-2 text-sm text-text-muted">
            <span class="material-symbols-outlined text-[18px]">filter_list</span>
            <span>Sort by: Match Score</span>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (rec of clinicalService.analysisResult()?.recommendations; track rec.productId) {
            <div class="group relative flex flex-col bg-surface rounded-xl shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 border border-border-light cursor-pointer overflow-hidden">
              <div class="absolute top-4 right-4 z-10 flex flex-col items-center justify-center w-14 h-14 bg-accent text-white shadow-md" style="clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);">
                <span class="text-[10px] font-bold uppercase tracking-wider opacity-90 leading-none mt-1">Match</span>
                <span class="text-base font-bold leading-none">{{ rec.matchScore }}%</span>
              </div>
              <div class="w-full aspect-[4/3] bg-background-light relative p-6 flex items-center justify-center border-b border-border-light">
                @if (rec.isPrimary) {
                  <div class="absolute top-4 left-4 flex gap-2">
                    <span class="bg-primary/10 text-primary text-[11px] font-bold px-2 py-1 rounded uppercase tracking-wide flex items-center gap-1">
                      <span class="material-symbols-outlined text-[12px]">verified</span> Primary Match
                    </span>
                  </div>
                } @else {
                  <div class="absolute top-4 left-4 flex gap-2">
                    <span class="bg-slate-200 text-slate-600 text-[11px] font-bold px-2 py-1 rounded uppercase tracking-wide flex items-center gap-1">
                      Alternative
                    </span>
                  </div>
                }
                <img [src]="rec.product?.imageUrl" [alt]="rec.product?.name" class="object-contain h-full mix-blend-multiply drop-shadow-md">
              </div>
              <div class="p-5 flex flex-col grow">
                <h3 class="text-lg font-bold text-text-main mb-2 leading-tight group-hover:text-primary transition-colors">{{ rec.product?.name }}</h3>
                
                <div class="flex items-center gap-1 mb-4">
                  <div class="flex text-warning text-[14px]">
                    @for (star of [1,2,3,4,5]; track star) {
                      <span class="material-symbols-outlined" [class.fill-current]="star <= (rec.product?.averageRating || 0)">
                        {{ star <= (rec.product?.averageRating || 0) ? 'star' : 'star_border' }}
                      </span>
                    }
                  </div>
                  <span class="text-xs text-text-muted font-medium">({{ rec.product?.reviews?.length || 0 }})</span>
                </div>

                <div class="flex flex-wrap gap-2 mb-6">
                  @for (feature of rec.product?.keyFeatures; track feature) {
                    <span class="bg-background-light text-text-main text-xs font-medium px-2.5 py-1 rounded-full border border-border-light">{{ feature }}</span>
                  }
                </div>
                <div class="mt-auto pt-4 border-t border-border-light flex items-center justify-between">
                  <button class="text-primary text-sm font-semibold flex items-center gap-1 hover:text-accent transition-colors" (click)="selectedProductId.set(rec.productId)">
                    View Efficacy Deep-Dive
                    <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                  <button class="bg-primary hover:bg-accent text-white rounded-lg p-2 transition-colors flex items-center justify-center shadow-sm">
                    <span class="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
      @if (selectedRec()) {
        <app-deep-dive-modal [recommendation]="selectedRec()" (close)="selectedProductId.set(null)"></app-deep-dive-modal>
      }
    </main>
  `
})
export class ResultsComponent {
  selectedProductId = signal<string | null>(null);
  
  selectedRec = computed(() => {
    const id = this.selectedProductId();
    if (!id) return null;
    return this.clinicalService.analysisResult()?.recommendations.find(r => r.productId === id) || null;
  });

  constructor(public clinicalService: ClinicalService) {}
}
