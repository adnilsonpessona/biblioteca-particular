import { NextRequest, NextResponse } from 'next/server';
import { db, normalizeIsbn, validIsbn } from '@/lib/books';
import { requireAuth } from '@/lib/require-auth';

export async function GET(req: NextRequest) {
  try {
    const unauthenticated = await requireAuth();
    if (unauthenticated) return unauthenticated;
    const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
    const status = req.nextUrl.searchParams.get('status');
    const p = await db();
    const values: unknown[] = [];
    const where: string[] = [];
    if (q) { values.push(`%${q}%`); where.push(`(title ILIKE $${values.length} OR array_to_string(authors, ' ') ILIKE $${values.length} OR isbn ILIKE $${values.length})`); }
    if (status && ['TO_READ','READING','READ'].includes(status)) { values.push(status); where.push(`status = $${values.length}`); }
    const result = await p.query(`SELECT * FROM books ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY updated_at DESC, title`, values);
    return NextResponse.json(result.rows);
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Erro ao carregar livros.' }, { status: 500 }); }
}
export async function POST(req: NextRequest) {
  try {
    const unauthenticated = await requireAuth();
    if (unauthenticated) return unauthenticated;
    const b = await req.json();
    const title = String(b.title ?? '').trim();
    if (!title) return NextResponse.json({ error: 'Informe o título.' }, { status: 400 });
    const isbn = b.isbn ? normalizeIsbn(String(b.isbn)) : null;
    if (isbn && !validIsbn(isbn)) return NextResponse.json({ error: 'ISBN inválido.' }, { status: 400 });
    const p = await db();
    const pagesRead = b.pages_read === '' || b.pages_read == null ? null : Number(b.pages_read);
    const totalPages = b.total_pages === '' || b.total_pages == null ? null : Number(b.total_pages);
    if ((pagesRead !== null && (!Number.isInteger(pagesRead) || pagesRead < 0)) || (totalPages !== null && (!Number.isInteger(totalPages) || totalPages < 1)) || (pagesRead !== null && totalPages !== null && pagesRead > totalPages)) return NextResponse.json({ error: 'Informe páginas inteiras válidas; páginas lidas não podem superar o total.' }, { status: 400 });
    const r = await p.query(`INSERT INTO books(isbn,title,authors,publisher,publication_year,description,cover_url,status,rating,pages_read,total_pages,started_at,finished_at,purchase_place,purchased_at)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`, [isbn,title,Array.isArray(b.authors) ? b.authors : [],b.publisher||null,b.publication_year||null,b.description||null,b.cover_url||null,b.status||'TO_READ',b.rating||null,pagesRead,totalPages,b.started_at||null,b.finished_at||null,b.purchase_place||null,b.purchased_at||null]);
    return NextResponse.json(r.rows[0], { status: 201 });
  } catch (e) { const message = (e as { code?: string }).code === '23505' ? 'Este ISBN já está cadastrado.' : e instanceof Error ? e.message : 'Não foi possível salvar.'; return NextResponse.json({ error: message }, { status: 400 }); }
}
