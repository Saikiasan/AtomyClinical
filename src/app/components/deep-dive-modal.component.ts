import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClinicalService } from '../services/clinical.service';

@Component({
  selector: 'app-deep-dive-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div class="bg-surface w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-border-light animate-in zoom-in-95 duration-200">
        
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b border-border-light bg-background-light">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <span class="material-symbols-outlined text-2xl">science</span>
            </div>
            <div>
              <h2 class="text-xl font-bold text-text-main leading-tight">{{ recommendation().product?.name }}</h2>
              <p class="text-sm text-text-muted flex items-center gap-1">
                <span class="material-symbols-outlined text-[14px]">verified</span>
                Clinical Match Score: <span class="font-bold text-primary">{{ recommendation().matchScore }}%</span>
              </p>
            </div>
          </div>
          <button class="text-text-muted hover:text-text-main transition-colors p-2 rounded-full hover:bg-border-light" (click)="close.emit()">
            <span class="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>

        <!-- Content -->
        <div class="p-6 overflow-y-auto custom-scrollbar flex-grow bg-surface">
          
          <!-- Rationale -->
          <div class="bg-primary/5 rounded-lg p-5 border border-primary/10 mb-8">
            <h3 class="text-sm font-bold text-text-main uppercase tracking-wider mb-2 flex items-center gap-2">
              <span class="material-symbols-outlined text-primary text-[18px]">psychology</span>
              AI Rationale
            </h3>
            <p class="text-sm text-text-main leading-relaxed">{{ recommendation().rationale }}</p>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Left Column: Image & Basic Info -->
            <div class="lg:col-span-1 flex flex-col items-center space-y-6">
              <div class="w-full aspect-square bg-background-light rounded-xl border border-border-light p-4 flex items-center justify-center relative shadow-inner">
                <img [src]="recommendation().product?.imageUrl" [alt]="recommendation().product?.name" class="object-contain h-full mix-blend-multiply drop-shadow-lg">
                <div class="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-text-main shadow-sm border border-border-light">
                  {{ recommendation().product?.price | currency }}
                </div>
              </div>
              <button class="w-full bg-primary hover:bg-accent text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 transform hover:-translate-y-0.5">
                <span class="material-symbols-outlined">shopping_cart_checkout</span>
                Add to Atomy Cart
              </button>
            </div>

            <!-- Right Column: Comparison Data -->
            <div class="lg:col-span-2 space-y-8">
              <div>
                <h3 class="text-lg font-bold text-text-main mb-4 flex items-center gap-2 border-b border-border-light pb-2">
                  <span class="material-symbols-outlined text-primary">compare_arrows</span>
                  Ingredient Dosage Fulfillment
                </h3>
                <div class="space-y-4">
                  @for (comp of recommendation().comparison; track comp.requirement) {
                    <div class="bg-background-light rounded-lg p-4 border border-border-light">
                      <div class="flex justify-between items-start mb-2">
                        <div>
                          <p class="text-sm font-bold text-text-main">{{ comp.requirement }}</p>
                          <p class="text-xs text-text-muted mt-0.5">Rx Spec: <span class="font-medium text-text-main">{{ comp.productSpec }}</span></p>
                        </div>
                        <span class="px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider"
                              [class.bg-emerald-100]="comp.status === 'Exact Match' || comp.status === 'Exceeds'"
                              [class.text-emerald-700]="comp.status === 'Exact Match' || comp.status === 'Exceeds'"
                              [class.bg-amber-100]="comp.status === 'Slight Variance'"
                              [class.text-amber-700]="comp.status === 'Slight Variance'"
                              [class.bg-rose-100]="comp.status === 'Missing'"
                              [class.text-rose-700]="comp.status === 'Missing'">
                          {{ comp.status }}
                        </span>
                      </div>
                      
                      <!-- Progress Bar -->
                      <div class="w-full bg-border-light rounded-full h-2 mt-3 overflow-hidden">
                        <div class="h-2 rounded-full transition-all duration-1000 ease-out"
                             [style.width.%]="comp.fulfillmentPercentage > 100 ? 100 : comp.fulfillmentPercentage"
                             [class.bg-emerald-500]="comp.fulfillmentPercentage >= 90"
                             [class.bg-amber-500]="comp.fulfillmentPercentage >= 50 && comp.fulfillmentPercentage < 90"
                             [class.bg-rose-500]="comp.fulfillmentPercentage < 50">
                        </div>
                      </div>
                      <div class="flex justify-end mt-1">
                        <span class="text-[10px] font-bold text-text-muted">{{ comp.fulfillmentPercentage }}% Fulfilled</span>
                      </div>
                    </div>
                  }
                </div>
              </div>

              <div>
                <h3 class="text-lg font-bold text-text-main mb-3 flex items-center gap-2 border-b border-border-light pb-2">
                  <span class="material-symbols-outlined text-primary">medical_information</span>
                  Clinical Notes
                </h3>
                <div class="bg-background-light rounded-lg p-4 border-l-4 border-primary text-sm text-text-main leading-relaxed shadow-sm">
                  {{ recommendation().clinicalNote }}
                </div>
              </div>
            </div>
          </div>

          <!-- Reviews Section -->
          <section class="mt-8 pt-8 border-t border-border-light">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-semibold text-text-main flex items-center gap-2">
                <span class="material-symbols-outlined text-primary">reviews</span>
                User Reviews
              </h3>
              <div class="flex items-center gap-2">
                <span class="text-2xl font-bold text-text-main">{{ recommendation().product?.averageRating | number:'1.1-1' }}</span>
                <div class="flex text-warning">
                  @for (star of [1,2,3,4,5]; track star) {
                    <span class="material-symbols-outlined" [class.fill-current]="star <= (recommendation().product?.averageRating || 0)">
                      {{ star <= (recommendation().product?.averageRating || 0) ? 'star' : 'star_border' }}
                    </span>
                  }
                </div>
                <span class="text-sm text-text-muted">({{ recommendation().product?.reviews?.length || 0 }} reviews)</span>
              </div>
            </div>

            <div class="space-y-4 mb-8">
              @if (recommendation().product?.reviews?.length === 0) {
                <p class="text-sm text-text-muted italic">No reviews yet. Be the first to review!</p>
              }
              @for (review of recommendation().product?.reviews; track review.id) {
                <div class="bg-background-light rounded-lg p-4 border border-border-light">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-semibold text-text-main text-sm">{{ review.author }}</span>
                    <span class="text-xs text-text-muted">{{ review.date | date:'mediumDate' }}</span>
                  </div>
                  <div class="flex text-warning text-[14px] mb-2">
                    @for (star of [1,2,3,4,5]; track star) {
                      <span class="material-symbols-outlined" [class.fill-current]="star <= review.rating">
                        {{ star <= review.rating ? 'star' : 'star_border' }}
                      </span>
                    }
                  </div>
                  <p class="text-sm text-text-main">{{ review.text }}</p>
                </div>
              }
            </div>

            <!-- Write a Review Form -->
            <div class="bg-surface border border-border-light rounded-lg p-5">
              <h4 class="font-semibold text-text-main mb-4">Write a Review</h4>
              <div class="flex items-center gap-2 mb-4">
                <span class="text-sm text-text-muted">Rating:</span>
                <div class="flex text-warning cursor-pointer">
                  @for (star of [1,2,3,4,5]; track star) {
                    <span class="material-symbols-outlined hover:scale-110 transition-transform" 
                          [class.fill-current]="star <= newReviewRating()"
                          (click)="newReviewRating.set(star)">
                      {{ star <= newReviewRating() ? 'star' : 'star_border' }}
                    </span>
                  }
                </div>
              </div>
              <textarea class="w-full h-24 resize-none rounded-lg border border-border-light bg-background-light p-3 text-text-main focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none mb-4 text-sm" placeholder="Share your experience with this product..." [value]="newReviewText()" (input)="newReviewText.set($any($event.target).value)"></textarea>
              <button class="bg-primary hover:bg-accent text-white px-6 py-2 rounded-lg font-semibold text-sm transition-colors disabled:opacity-50" [disabled]="!newReviewRating() || !newReviewText().trim()" (click)="submitReview()">
                Submit Review
              </button>
            </div>
          </section>

        </div>
      </div>
    </div>
  `
})
export class DeepDiveModalComponent {
  recommendation = input.required<any>();
  close = output<void>();

  newReviewRating = signal(0);
  newReviewText = signal('');

  constructor(private clinicalService: ClinicalService) {}

  submitReview() {
    if (this.newReviewRating() && this.newReviewText().trim()) {
      this.clinicalService.addReview(
        this.recommendation().productId,
        this.newReviewRating(),
        this.newReviewText()
      );
      this.newReviewRating.set(0);
      this.newReviewText.set('');
    }
  }
}
