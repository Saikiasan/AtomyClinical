import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/assessment.component').then(m => m.AssessmentComponent)
  },
  {
    path: 'analyzing',
    loadComponent: () => import('./components/analysis.component').then(m => m.AnalysisComponent)
  },
  {
    path: 'results',
    loadComponent: () => import('./components/results.component').then(m => m.ResultsComponent)
  }
];
