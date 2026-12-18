import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { FIREBASE_DB_URL } from './firebase.config';

const DB_URL = FIREBASE_DB_URL.replace(/\/+$/, '');

// Prie kiekvienos užklausos į Realtime Database prideda prisijungusio vartotojo žetoną (?auth=...)
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const vartotojas = inject(AuthService).vartotojas();

  if (!vartotojas || !req.url.startsWith(DB_URL)) {
    return next(req);
  }

  return next(req.clone({ setParams: { auth: vartotojas.token } }));
};
