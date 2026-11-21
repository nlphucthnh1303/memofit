import {RenderMode, ServerRoute} from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'dashboard/vocabulary/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'dashboard/crm/users/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'dashboard/exams/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
