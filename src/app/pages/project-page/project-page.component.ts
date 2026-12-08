import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { HeaderComponent } from '../../header/header.component';
import { MobileHeaderComponent } from '../../mobile-header/mobile-header.component';
import { MobileNavbarComponent } from '../../mobile-navbar/mobile-navbar.component';
import { Project } from './project.model';
import { PROJECT_ID_ROUTE_KEY, PROJECTS } from './projects.data';

@Component({
  selector: 'app-project-page',
  standalone: true,
  imports: [TranslatePipe, HeaderComponent, MobileHeaderComponent, MobileNavbarComponent],
  templateUrl: './project-page.component.html',
  styleUrl: './project-page.component.scss',
})
export class ProjectPageComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // Each project has its own route config, so Angular creates a new instance per project:
  // reading the snapshot once is enough.
  readonly project: Project = this.findProject(this.route.snapshot.data[PROJECT_ID_ROUTE_KEY]);
  readonly isMobileMenuOpen = signal(false);

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((isOpen) => !isOpen);
  }

  goToNextProject(): void {
    const currentIndex = PROJECTS.indexOf(this.project);
    const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];
    this.router.navigate(['/', nextProject.path]);
  }

  /** Back to the project overview on the main page, without the smooth-scroll animation. */
  goBack(): void {
    this.router.navigate(['/']).then(() => {
      requestAnimationFrame(() => {
        const originalBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';

        document
          .getElementById('my-craft-section')
          ?.scrollIntoView({ behavior: 'auto', block: 'start' });

        requestAnimationFrame(() => {
          document.documentElement.style.scrollBehavior = originalBehavior;
        });
      });
    });
  }

  private findProject(projectId: string): Project {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) {
      throw new Error(`Unknown project id "${projectId}" in route data`);
    }
    return project;
  }
}
