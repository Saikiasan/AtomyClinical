import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ClinicalService } from '../services/clinical.service';

@Component({
  selector: 'app-assessment',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="flex-grow flex flex-col items-center py-12 px-6 w-full">
      <div class="w-full max-w-[1200px] flex flex-col gap-8">
        <div class="text-center space-y-3 mb-4">
          <h2 class="text-3xl md:text-4xl font-bold tracking-tight text-text-main">Personalised Clinical Assessment</h2>
          <p class="text-text-muted text-base md:text-lg max-w-2xl mx-auto">Build your health profile, upload prescriptions, or check symptoms for tailored Atomy supplement plans.</p>
        </div>

        <div class="bg-surface rounded-xl shadow-sm border border-border-light p-8 md:p-12 space-y-10">

          <!-- Section 1: Health Profile -->
          <section>
            <h3 class="text-xl font-bold text-text-main mb-4 flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">health_metrics</span> 
              1. Health Profile
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-bold text-text-main uppercase tracking-wider mb-3">Health Goals</label>
                <div class="flex flex-wrap gap-2">
                  @for (goal of AVAILABLE_GOALS; track goal) {
                    <button class="px-4 py-2 rounded-full border text-sm font-medium transition-colors"
                            [class.bg-primary]="goals().includes(goal)"
                            [class.text-white]="goals().includes(goal)"
                            [class.border-primary]="goals().includes(goal)"
                            [class.bg-background-light]="!goals().includes(goal)"
                            [class.border-border-light]="!goals().includes(goal)"
                            [class.text-text-main]="!goals().includes(goal)"
                            (click)="toggleSelection(goals, goal)">
                      {{ goal }}
                    </button>
                  }
                </div>
              </div>
              <div class="space-y-4">
                <div>
                  <label for="allergies" class="block text-sm font-bold text-text-main uppercase tracking-wider mb-2">Known Allergies</label>
                  <input id="allergies" type="text" class="w-full rounded-lg border border-border-light bg-background-light p-3 text-text-main focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none" placeholder="e.g., Shellfish, Soy..." [value]="allergies()" (input)="allergies.set($any($event.target).value)">
                </div>
                <div>
                  <label for="conditions" class="block text-sm font-bold text-text-main uppercase tracking-wider mb-2">Other Health Conditions</label>
                  <input id="conditions" type="text" class="w-full rounded-lg border border-border-light bg-background-light p-3 text-text-main focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none" placeholder="e.g., Hypertension, Diabetes..." [value]="conditions()" (input)="conditions.set($any($event.target).value)">
                </div>
              </div>
            </div>
          </section>

          <hr class="border-border-light">

          <!-- Section 2: Symptom Checker -->
          <section>
            <h3 class="text-xl font-bold text-text-main mb-4 flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">stethoscope</span> 
              2. Symptom Checker
            </h3>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-bold text-text-main uppercase tracking-wider mb-3">Common Symptoms</label>
                <div class="flex flex-wrap gap-2">
                  @for (symp of COMMON_SYMPTOMS; track symp) {
                    <button class="px-4 py-2 rounded-full border text-sm font-medium transition-colors"
                            [class.bg-warning]="selectedSymptoms().includes(symp)"
                            [class.text-white]="selectedSymptoms().includes(symp)"
                            [class.border-warning]="selectedSymptoms().includes(symp)"
                            [class.bg-background-light]="!selectedSymptoms().includes(symp)"
                            [class.border-border-light]="!selectedSymptoms().includes(symp)"
                            [class.text-text-main]="!selectedSymptoms().includes(symp)"
                            (click)="toggleSelection(selectedSymptoms, symp)">
                      {{ symp }}
                    </button>
                  }
                </div>
              </div>
              <div>
                <label for="symptoms" class="block text-sm font-bold text-text-main uppercase tracking-wider mb-2">Describe Symptoms</label>
                <textarea id="symptoms" class="w-full h-[100px] resize-none rounded-lg border border-border-light bg-background-light p-4 text-text-main placeholder:text-text-muted/60 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-shadow text-base" placeholder="Describe how you're feeling..." [value]="symptomsText()" (input)="symptomsText.set($any($event.target).value)"></textarea>
              </div>
            </div>
          </section>

          <hr class="border-border-light">

          <!-- Section 3: Prescription Upload -->
          <section>
            <h3 class="text-xl font-bold text-text-main mb-4 flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">prescriptions</span> 
              3. Clinical Data (Optional)
            </h3>
            <div class="relative group cursor-pointer flex flex-col items-center justify-center h-[200px] rounded-lg border-2 border-dashed border-primary/50 bg-background-light hover:bg-primary/5 transition-colors duration-200"
                 (dragover)="onDragOver($event)" (dragleave)="onDragLeave($event)" (drop)="onDrop($event)"
                 [class.bg-primary]="isDragging()" [style.background-color]="isDragging() ? 'rgba(5, 175, 209, 0.1)' : ''">
              <input type="file" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" accept=".pdf,.jpg,.jpeg,.png" (change)="onFileSelected($event)">
              <div class="flex flex-col items-center text-center p-6 space-y-4 pointer-events-none">
                <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-200">
                  <span class="material-symbols-outlined text-3xl">post_add</span>
                </div>
                <div>
                  <p class="text-lg font-bold text-text-main mb-1">{{ selectedFile() ? selectedFile()!.name : 'Drag & Drop Prescription (Rx)' }}</p>
                  <p class="text-sm text-text-muted">Supports PDF, JPG, PNG (Max 10MB)</p>
                </div>
              </div>
            </div>
          </section>

          <div class="mt-10 pt-8 border-t border-border-light">
            <button class="w-full h-14 rounded-lg bg-primary hover:bg-[#049bb9] text-white font-bold text-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" [disabled]="!canAnalyze()" (click)="analyze()">
              <span class="material-symbols-outlined text-[20px]">troubleshoot</span>
              Generate Personalised Plan
            </button>
            <p class="text-center text-xs text-text-muted mt-4 flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[14px]">lock</span>
              Your medical data is securely encrypted and never stored.
            </p>
          </div>
        </div>
      </div>
    </main>
  `
})
export class AssessmentComponent {
  AVAILABLE_GOALS = ['Energy', 'Sleep', 'Immunity', 'Digestion', 'Joint Health', 'Focus', 'Heart Health'];
  COMMON_SYMPTOMS = ['Fatigue', 'Insomnia', 'Joint Pain', 'Bloating', 'Brain Fog', 'Frequent Colds', 'Stress'];

  isDragging = signal(false);
  selectedFile = signal<File | null>(null);
  symptomsText = signal('');
  selectedSymptoms = signal<string[]>([]);
  goals = signal<string[]>([]);
  allergies = signal('');
  conditions = signal('');

  constructor(private clinicalService: ClinicalService) {}

  toggleSelection(listSignal: ReturnType<typeof signal<string[]>>, item: string) {
    const current = listSignal();
    if (current.includes(item)) {
      listSignal.set(current.filter(i => i !== item));
    } else {
      listSignal.set([...current, item]);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
    if (event.dataTransfer?.files.length) {
      this.selectedFile.set(event.dataTransfer.files[0]);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile.set(input.files[0]);
    }
  }

  canAnalyze(): boolean {
    return !!this.selectedFile() || 
           this.symptomsText().trim().length > 0 || 
           this.selectedSymptoms().length > 0 || 
           this.goals().length > 0;
  }

  analyze() {
    this.clinicalService.inputData.set({
      file: this.selectedFile() || undefined,
      symptomsText: this.symptomsText() || undefined,
      selectedSymptoms: this.selectedSymptoms(),
      goals: this.goals(),
      allergies: this.allergies(),
      conditions: this.conditions()
    });
    this.clinicalService.analyze();
  }
}
