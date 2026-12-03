import { Injectable, signal } from '@angular/core';

type DemoUser = { name: string; email: string; password: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'kitab-demo-jwt';
  private readonly userKey = 'kitab-demo-user';
  readonly currentUser = signal<DemoUser | null>(this.readUser());

  register(name: string, email: string, password: string): string | null {
    const users = this.readUsers();
    if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
      return 'This email is already registered. Try signing in.';
    }
    const user = { name, email, password };
    users.push(user);
    localStorage.setItem('kitab-demo-users', JSON.stringify(users));
    this.startSession(user);
    return null;
  }

  login(email: string, password: string): boolean {
    const user = this.readUsers().find(
      (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password,
    );
    if (!user) return false;
    this.startSession(user);
    return true;
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  private startSession(user: DemoUser): void {
    // Demo only: JWT-shaped token to practice client-side storage and route guards.
    const payload = btoa(JSON.stringify({ sub: user.email, name: user.name, demo: true }));
    localStorage.setItem(this.tokenKey, `demo.${payload}.token`);
    localStorage.setItem(this.userKey, JSON.stringify({ name: user.name, email: user.email }));
    this.currentUser.set(user);
  }

  private readUsers(): DemoUser[] {
    try { return JSON.parse(localStorage.getItem('kitab-demo-users') ?? '[]') as DemoUser[]; }
    catch { return []; }
  }

  private readUser(): DemoUser | null {
    try { return JSON.parse(localStorage.getItem(this.userKey) ?? 'null') as DemoUser | null; }
    catch { return null; }
  }
}
