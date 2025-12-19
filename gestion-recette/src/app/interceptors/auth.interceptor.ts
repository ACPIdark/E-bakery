import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // CRITICAL: Add credentials to ALL requests
    const authReq = req.clone({
      withCredentials: true,
      setHeaders: {
        'Accept': 'application/json'
      }
    });

    // Only add Content-Type for non-FormData requests
    let finalReq = authReq;
    if (!(req.body instanceof FormData) && !authReq.headers.has('Content-Type')) {
      finalReq = authReq.clone({
        setHeaders: {
          'Content-Type': 'application/json'
        }
      });
    }

    console.log('🔐 [Interceptor] Adding credentials to:', {
      method: req.method,
      url: req.url,
      withCredentials: true,
      hasBody: !!req.body
    });

    return next.handle(finalReq);
  }
}
