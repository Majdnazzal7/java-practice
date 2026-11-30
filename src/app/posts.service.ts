import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Post {
  id: number;
  title: string;
  body: string;
}

@Injectable({ providedIn: 'root' })
export class PostsService {
  private readonly endpoint = '/api/posts';

  // Topic: Angular service keeps API calls away from the component.
  constructor(private readonly http: HttpClient) {}

  // Topic: GET request. HttpClient returns an Observable.
  getPosts(tryError = false): Observable<Post[]> {
    return this.http.get<Post[]>(this.endpoint, {
      // A query parameter only used by this mock to demonstrate error handling.
      params: tryError ? { fail: 'true' } : {},
    });
  }

  // Topic: POST request. The post object becomes the JSON request body.
  createPost(title: string, body: string): Observable<Post> {
    return this.http.post<Post>(this.endpoint, { title, body });
  }
}
