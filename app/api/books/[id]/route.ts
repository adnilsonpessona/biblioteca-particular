import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/books';
import { requireAuth } from '@/lib/require-auth';
type Ctx = { params: Promise<{ id: string }> };
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const unauthenticated = await requireAuth();
    if (unauthenticated) return unauthenticated;
    const { id } = await params; const b = await req.json(); const p = await db();
    const pagesRead = b.pages_read === '' || b.pages_read == null ? null : Number(b.pages_read);
    const totalPages = b.total_pages === '' || b.total_pages == null ? null : Number(b.total_pages);
    if ((pagesRead !== null && (!Number.isInteger(pagesRead) || pagesRead < 0)) || (totalPages !== null && (!Number.isInteger(totalPages) || totalPages < 1)) || (pagesRead !== null && totalPages !== null && pagesRead > totalPages)) return NextResponse.json({ error: 'Informe páginas inteiras válidas; páginas lidas não podem superar o total.' }, { status: 400 });
    const r = await p.query(`UPDATE books SET title=$2, authors=$3, description=$4, status=$5, rating=$6, pages_read=$7, total_pages=$8, started_at=$9, finished_at=$10, purchase_place=$11, purchased_at=$12, cover_url=$13, updated_at=now() WHERE id=$1 RETURNING *`, [id,b.title,b.authors,b.description||null,b.status,b.rating||null,pagesRead,totalPages,b.started_at||null,b.finished_at||null,b.purchase_place||null,b.purchased_at||null,b.cover_url?.trim()||null]);
    return r.rowCount ? NextResponse.json(r.rows[0]) : NextResponse.json({ error: 'Livro não encontrado.' }, { status: 404 });
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Não foi possível atualizar.' }, { status: 400 }); }
}
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const unauthenticated = await requireAuth();
  if (unauthenticated) return unauthenticated;
  const { id } = await params; const p = await db(); const r = await p.query('DELETE FROM books WHERE id=$1', [id]);
  return r.rowCount ? new NextResponse(null, { status: 204 }) : NextResponse.json({ error: 'Livro não encontrado.' }, { status: 404 });
}
