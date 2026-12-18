import { Routes } from '@angular/router';
import { MainPageComponent } from './main-page/main-page.component';
import { PROJECT_ID_ROUTE_KEY, PROJECTS } from './pages/project-page/projects.data';

// One route per project, all rendered by the same lazy-loaded page component
const projectRoutes: Routes = PROJECTS.map((project) => ({
  path: project.path,
  title: `${project.title} – Marco Palummieri`,
  loadComponent: () =>
    import('./pages/project-page/project-page.component').then(
      (m) => m.ProjectPageComponent,
    ),
  data: { [PROJECT_ID_ROUTE_KEY]: project.id },
}));

export const routes: Routes = [
  { path: '', component: MainPageComponent },
  ...projectRoutes,
  {
    path: 'imprint',
    title: 'Impressum – Marco Palummieri',
    loadComponent: () =>
      import('./imprint/imprint.component').then((m) => m.ImprintComponent),
  },
  {
    path: 'privacyPolicy',
    title: 'Datenschutzerklärung – Marco Palummieri',
    loadComponent: () =>
      import('./privacy-policy/privacy-policy.component').then(
        (m) => m.PrivacyPolicyComponent,
      ),
  },
];
