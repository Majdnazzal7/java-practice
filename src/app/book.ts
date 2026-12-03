export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
}

export const BOOKS: Book[] = [
  { id: 'journey', title: 'A Journey Within', author: 'Sara Khalil', description: 'A short guide to understanding yourself.' },
  { id: 'sea', title: 'Letters from the Sea', author: 'Hiba Mansour', description: 'Stories from a quiet coastal town.' },
  { id: 'garden', title: 'A Little Garden', author: 'Mariam Hamdan', description: 'Short stories about new beginnings.' },
];
