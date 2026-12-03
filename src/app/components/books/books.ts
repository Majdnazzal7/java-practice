import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BOOKS } from '../../book';

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './books.html',
  styleUrl: './books.css',
})
export class BooksComponent {
  books = BOOKS;
}
