import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Post, PostsService } from './posts.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly postsService = inject(PostsService); // Topic: Dependency Injection.
  posts = signal<Post[]>([]);
  title = '';
  body = '';
  loading = signal(false);
  message = signal('Click “Get posts” to begin.');
  error = signal('');

  loadPosts(tryError = false): void {
    this.loading.set(true);
    this.error.set('');
    this.message.set('Sending request…');

    // Topic: subscribe handles the Observable response, success and error.
    this.postsService.getPosts(tryError).subscribe({
      next: (posts) => {
        this.posts.set(posts);
        this.loading.set(false);
        this.message.set(`Request successful · 200 OK · ${posts.length} posts`);
      },
      error: (error: HttpErrorResponse) => this.showError(error),
    });
  }

  addPost(): void {
    if (!this.title.trim() || !this.body.trim()) return;
    this.loading.set(true);
    this.error.set('');
    this.message.set('Sending post…');

    this.postsService.createPost(this.title.trim(), this.body.trim()).subscribe({
      next: (post) => {
        this.posts.update((posts) => [post, ...posts]);
        this.title = '';
        this.body = '';
        this.loading.set(false);
        this.message.set(`Post created · 201 Created · Post #${post.id}`);
      },
      error: (error: HttpErrorResponse) => this.showError(error),
    });
  }

  private showError(error: HttpErrorResponse): void {
    // Topic: HTTP error handling and displaying the response status to the user.
    this.loading.set(false);
    this.error.set(`Request failed (${error.status}): ${error.statusText || 'Unexpected error'}`);
    this.message.set('The request failed. Try again.');
  }
}
