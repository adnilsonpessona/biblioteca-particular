import { NextRequest, NextResponse } from 'next/server';
import { normalizeIsbn, validIsbn } from '@/lib/books';
import { requireAuth } from '@/lib/require-auth';
export async function GET(req: NextRequest) {
  const unauthenticated = await requireAuth();
  if (unauthenticated) return unauthenticated;
  const isbn = normalizeIsbn(req.nextUrl.searchParams.get('isbn') ?? '');
  if (!validIsbn(isbn)) return NextResponse.json({ error: 'Digite um ISBN-10 ou ISBN-13 válido.' }, { status: 400 });
  const year = (value?: string) => value ? Number(value.match(/\d{4}/)?.[0]) || null : null;
  const timeout = { signal: AbortSignal.timeout(12000), next: { revalidate: 3600 } };
  const failures: string[] = [];

  // Google Books is queried first because its API key is configured server-side.
  try {
    const params = new URLSearchParams({ q: `isbn:${isbn}` });
    if (process.env.GOOGLE_BOOKS_API_KEY) params.set('key', process.env.GOOGLE_BOOKS_API_KEY);
    const response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params}`, timeout);
    if (response.ok) {
      const data = await response.json(); const item = data.items?.[0]?.volumeInfo;
      if (item) return NextResponse.json({ isbn, title: item.title ?? '', authors: item.authors ?? [], publisher: item.publisher ?? '', publication_year: year(item.publishedDate), description: item.description ?? '', cover_url: (item.imageLinks?.thumbnail ?? item.imageLinks?.smallThumbnail ?? '').replace('http://','https://') });
    } else failures.push('Google Books não retornou resultado');
  } catch { failures.push('Google Books não respondeu'); }

  // Fall back to Open Library if Google Books has no record or is unavailable.
  try {
    const editionResponse = await fetch(`https://openlibrary.org/isbn/${encodeURIComponent(isbn)}.json`, timeout);
    if (editionResponse.ok) {
      const item = await editionResponse.json();
      let authors: string[] = [];
      try {
        const searchResponse = await fetch(`https://openlibrary.org/search.json?isbn=${encodeURIComponent(isbn)}&fields=author_name&limit=1`, timeout);
        if (searchResponse.ok) authors = (await searchResponse.json()).docs?.[0]?.author_name ?? [];
      } catch { /* Metadata remains useful without author names. */ }
      const coverId = item.covers?.[0];
      return NextResponse.json({ isbn, title: item.title ?? '', authors, publisher: Array.isArray(item.publishers) ? item.publishers[0] ?? '' : '', publication_year: year(item.publish_date), description: typeof item.notes === 'string' ? item.notes : '', cover_url: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : '' });
    }
  } catch { failures.push('Open Library não respondeu'); }

  if (failures.length === 2) return NextResponse.json({ error: 'As fontes de livros estão temporariamente indisponíveis. Preencha os dados manualmente e tente buscar a capa depois.' }, { status: 502 });
  return NextResponse.json({ error: 'Nenhum livro encontrado. Você pode preencher os dados manualmente.' }, { status: 404 });
}
