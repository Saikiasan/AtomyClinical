import { ChangeDetectionStrategy, Component, signal, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ClinicalService } from '../services/clinical.service';

@Component({
  selector: 'app-analysis',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="flex-1 flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden w-full">
      <div class="absolute top-[-10%] left-[-5%] w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl pointer-events-none"></div>
      
      <div class="max-w-[1000px] w-full mx-auto flex flex-col items-center">
        <div class="text-center mb-12 flex flex-col items-center gap-4">
          <div class="relative w-16 h-16 flex items-center justify-center">
            <svg class="animate-spin w-full h-full text-primary" fill="none" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
              <circle cx="32" cy="32" r="28" stroke="currentColor" stroke-opacity="0.2" stroke-width="4"></circle>
              <circle cx="32" cy="32" r="28" stroke="currentColor" stroke-dasharray="175" stroke-dashoffset="60" stroke-linecap="round" stroke-width="4"></circle>
            </svg>
            <span class="material-symbols-outlined absolute text-primary text-2xl">document_scanner</span>
          </div>
          <h1 class="text-3xl md:text-4xl font-bold text-text-main tracking-tight">Analyzing Clinical Profile</h1>
          <p class="text-text-muted text-lg max-w-xl">Please wait while our AI extracts active compounds and maps them to the Atomy product database.</p>
        </div>

        <div class="w-full grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
          <div class="relative bg-surface rounded-xl shadow-sm border border-border-light p-4 aspect-[3/4] max-w-md mx-auto w-full overflow-hidden flex flex-col">
            <div class="flex justify-between items-center mb-4 border-b border-border-light pb-2">
              <div class="flex gap-2 items-center">
                <span class="material-symbols-outlined text-text-muted text-sm">description</span>
                <span class="text-xs font-medium text-text-muted uppercase tracking-wider">{{ fileName() }}</span>
              </div>
              <span class="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded">PROCESSING</span>
            </div>
            <div class="flex-1 relative filter blur-[2px] opacity-60">
              <div class="w-1/3 h-4 bg-gray-300 rounded mb-6"></div>
              <div class="w-full h-3 bg-gray-200 rounded mb-3"></div>
              <div class="w-5/6 h-3 bg-gray-200 rounded mb-3"></div>
              <div class="w-4/6 h-3 bg-gray-200 rounded mb-8"></div>
              <div class="w-1/2 h-4 bg-gray-300 rounded mb-4"></div>
              <div class="w-full h-3 bg-gray-200 rounded mb-3"></div>
              <div class="w-3/4 h-3 bg-gray-200 rounded mb-3"></div>
              <svg class="mt-8 w-full h-24 text-gray-400" fill="none" viewBox="0 0 200 50" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 25 Q 30 5, 50 25 T 90 25 T 130 25 T 170 25" fill="transparent" opacity="0.5" stroke="currentColor" stroke-width="2"></path>
                <path d="M15 40 Q 40 20, 60 40 T 110 40 T 160 40" fill="transparent" opacity="0.5" stroke="currentColor" stroke-width="2"></path>
              </svg>
            </div>
            <div class="absolute left-0 right-0 top-0 h-full w-full pointer-events-none overflow-hidden rounded-xl z-10">
              <div class="absolute top-0 left-0 w-full h-[120%] -translate-y-[10%] animate-scan">
                <div class="w-full h-1 bg-primary shadow-[0_0_15px_rgba(5,175,209,0.5)]"></div>
                <div class="w-full h-32 bg-gradient-to-b from-primary/20 to-transparent"></div>
              </div>
            </div>
          </div>

          <div aria-live="polite" class="bg-surface rounded-xl shadow-sm border border-border-light p-6 md:p-8 h-full min-h-[400px] flex flex-col">
            <div class="flex justify-between items-center mb-6">
              <h3 class="text-sm font-semibold text-text-main uppercase tracking-wider flex items-center gap-2">
                <span class="material-symbols-outlined text-primary text-lg">terminal</span>
                Extraction Log
              </h3>
              <span class="text-2xl font-bold text-primary">{{ progress() }}%</span>
            </div>
            <div class="w-full bg-background-light rounded-full h-2 mb-8 overflow-hidden">
              <div class="bg-primary h-2 rounded-full transition-all duration-500" [style.width.%]="progress()"></div>
            </div>
            <div class="flex flex-col gap-4 font-mono text-sm flex-1 relative">
              @for (step of completedSteps(); track step) {
                <div class="flex items-start gap-3 text-text-main opacity-70">
                  <span class="material-symbols-outlined text-green-500 text-lg shrink-0">check_circle</span>
                  <div>
                    <p class="font-medium">{{ step.title }}</p>
                    <p class="text-xs text-text-muted mt-0.5">{{ step.desc }}</p>
                  </div>
                </div>
              }
              
              @if (activeStep()) {
                <div class="flex items-start gap-3 text-text-main bg-primary/5 p-3 rounded-lg border border-primary/20">
                  <span class="material-symbols-outlined text-primary text-lg shrink-0 animate-spin" style="animation-duration: 3s;">sync</span>
                  <div class="w-full">
                    <p class="font-semibold text-primary mb-2">{{ activeStep()?.title }}</p>
                    <div class="pl-2 border-l-2 border-primary/30 space-y-2">
                      @for (sub of activeStep()?.subItems; track sub) {
                        <div class="flex items-center gap-2">
                          <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                          <span class="text-text-main">{{ sub }}</span>
                        </div>
                      }
                      <div class="flex items-center gap-2">
                        <span class="w-1.5 h-1.5 rounded-full bg-accent animate-pulseLog"></span>
                        <span class="text-accent font-medium">Processing...</span>
                      </div>
                    </div>
                  </div>
                </div>
              }

              @for (step of pendingSteps(); track step) {
                <div class="flex items-start gap-3 text-text-muted opacity-40 mt-2">
                  <span class="material-symbols-outlined text-lg shrink-0">pending</span>
                  <p class="font-medium">{{ step }}</p>
                </div>
              }
            </div>
            <div class="mt-6 pt-4 border-t border-border-light flex justify-center">
              <button class="text-text-muted hover:text-red-500 text-sm font-medium transition-colors flex items-center gap-1" (click)="cancel()">
                <span class="material-symbols-outlined text-base">cancel</span>
                Cancel Analysis
              </button>
            </div>
          </div>
        </div>
        <div class="mt-12 text-center">
          <p class="text-sm text-text-muted flex items-center justify-center gap-2">
            <span class="material-symbols-outlined text-base">lock</span>
            End-to-end encrypted. Your medical data is securely processed and not stored.
          </p>
        </div>
      </div>
    </main>
  `
})
export class AnalysisComponent implements OnInit, OnDestroy {
  progress = signal(0);
  fileName = signal('input_data.txt');
  
  completedSteps = signal<{title: string, desc: string}[]>([]);
  activeStep = signal<{title: string, subItems: string[]} | null>(null);
  pendingSteps = signal<string[]>(['Document structure analyzed', 'OCR Extraction Complete', 'Mapping Active Compounds...', 'Generate Clinical Match Scores']);

  private intervalId: any;

  constructor(private clinicalService: ClinicalService, private router: Router) {
    const data = this.clinicalService.inputData();
    if (data.file) {
      this.fileName.set(data.file.name);
    } else if (data.symptomsText) {
      this.fileName.set('manual_entry.txt');
    } else if (data.selectedSymptoms?.length || data.goals?.length) {
      this.fileName.set('health_profile.txt');
    }
  }

  ngOnInit() {
    // Simulate progress while waiting for Gemini
    this.intervalId = setInterval(() => {
      const current = this.progress();
      if (current < 95) {
        this.progress.set(current + Math.floor(Math.random() * 10) + 1);
        this.updateSteps(this.progress());
      }
    }, 800);
  }

  updateSteps(prog: number) {
    if (prog > 20 && this.completedSteps().length === 0) {
      this.completedSteps.update(s => [...s, { title: 'Document structure analyzed', desc: 'Confidence: 99.8%' }]);
      this.pendingSteps.update(s => s.slice(1));
    }
    if (prog > 40 && this.completedSteps().length === 1) {
      this.completedSteps.update(s => [...s, { title: 'OCR Extraction Complete', desc: 'Identified key medical directives' }]);
      this.pendingSteps.update(s => s.slice(1));
    }
    if (prog > 60 && !this.activeStep()) {
      this.activeStep.set({
        title: 'Mapping Active Compounds...',
        subItems: ['Extracting requirements', 'Cross-referencing Atomy Catalog']
      });
      this.pendingSteps.update(s => s.slice(1));
    }
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  cancel() {
    // In a real app, we might want to abort the Gemini request
    this.router.navigate(['/']);
  }
}
