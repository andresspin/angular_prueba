import { Routes } from '@angular/router';
import { Login } from './features/login/login';
import { Calendar } from './features/calendar/calendar';
import { AdminSessions } from './features/admin/admin-sessions';
import { Layout } from './layout/layout';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [

  {
    path: 'login',
    component: Login
  },

  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      {
        path: 'calendar',
        component: Calendar
      },
      {
        path: 'admin',
        component: AdminSessions,
        canActivate: [adminGuard]
      },
      {
        path: '',
        redirectTo: 'calendar',
        pathMatch: 'full'
      }
    ]
  }
];
