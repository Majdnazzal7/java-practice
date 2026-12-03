import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { AccountComponent } from './components/account/account';
import { AuthComponent } from './components/auth/auth';
import { BookDetailComponent } from './components/book-details/book-details';
import { BooksComponent } from './components/books/books';
import { HomeComponent } from './components/dashboard/dashboard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'books', component: BooksComponent },
  { path: 'books/:id', component: BookDetailComponent },
  { path: 'login', component: AuthComponent },
  { path: 'register', component: AuthComponent, data: { mode: 'register' } },
  { path: 'account', component: AccountComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
