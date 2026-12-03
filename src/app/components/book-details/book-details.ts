import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BOOKS } from '../../book';

@Component({
  selector: 'app-book-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './book-details.html',
  styleUrl: './book-details.css',
})
export class BookDetailComponent {
  private route = inject(ActivatedRoute);
  book = BOOKS.find((item) => item.id === this.route.snapshot.paramMap.get('id'));
}
