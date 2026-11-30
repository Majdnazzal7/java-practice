import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';
import { Post } from './posts.service';

// A local API simulator implemented as an interceptor: HttpClient requests stay
// real, but /api/* receives an in-browser response instead of going to a server.
let posts: Post[] = [
  { id: 1, title: 'First GET request', body: 'This post came from the demo API.' },
  { id: 2, title: 'POST request', body: 'Use the form to add another post.' },
];
let nextId = 3;

export const mockApiInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) return next(request);

  if (request.urlWithParams.includes('fail=true')) {
    return throwError(() => new HttpErrorResponse({ status: 500, statusText: 'Demo API error' })).pipe(delay(200));
  }

  if (request.url === '/api/posts' && request.method === 'GET') {
    return of(new HttpResponse<Post[]>({ status: 200, body: [...posts] })).pipe(delay(200));
  }

  if (request.url === '/api/posts' && request.method === 'POST') {
    const body = request.body as { title: string; body: string };
    const post: Post = { id: nextId++, ...body };
    posts = [post, ...posts];
    return of(new HttpResponse<Post>({ status: 201, body: post })).pipe(delay(200));
  }

  return throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Endpoint not found' }));
};
