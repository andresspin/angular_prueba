import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';

export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.endsWith('/api/login') && req.method === 'POST') {
    const { email } = req.body as any;
    const isAdmin = email.includes('@sdi.es');

    const mockUser = {
      token: 'fake-jwt-token',
      email: email,
      role: isAdmin ? 'ADMIN' : 'USER',
      city: 'Madrid' // Ciudad asignada al admin para pruebas
    };

    return of(new HttpResponse({ status: 200, body: mockUser })).pipe(delay(500));
  }
  return next(req);
};