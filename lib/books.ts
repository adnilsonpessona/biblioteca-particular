import { Pool } from 'pg';

export type Status = 'TO_READ' | 'READING' | 'READ';
export type Book = { id: string; isbn: string | null; title: string; authors: string[]; publisher: string | null; publication_year: number | null; description: string | null; cover_url: string | null; status: Status; rating: number | null; pages_read: number | null; total_pages: number | null; started_at: string | null; finished_at: string | null; purchase_place: string | null; purchased_at: string | null };

const globalPool = globalThis as typeof globalThis & { libraryPool?: Pool; libraryReady?: Promise<void> };
function pool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não configurada.');
  return globalPool.libraryPool ??= new Pool({ connectionString: process.env.DATABASE_URL });
}
export async function db() {
  const p = pool();
  globalPool.libraryReady ??= p.query(`CREATE TABLE IF NOT EXISTS books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), isbn TEXT UNIQUE, title TEXT NOT NULL, authors TEXT[] NOT NULL DEFAULT '{}',
    publisher TEXT, publication_year INTEGER, description TEXT, cover_url TEXT, status TEXT NOT NULL DEFAULT 'TO_READ' CHECK(status IN ('TO_READ','READING','READ')),
    rating NUMERIC(2,1) CHECK(rating IS NULL OR (rating >= 1 AND rating <= 5 AND rating * 2 = trunc(rating * 2))),
    started_at DATE, finished_at DATE, purchase_place TEXT, purchased_at DATE, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK(started_at IS NULL OR finished_at IS NULL OR finished_at >= started_at)
  )`).then(() => undefined);
  await globalPool.libraryReady;
  await p.query('ALTER TABLE books ADD COLUMN IF NOT EXISTS pages_read INTEGER CHECK (pages_read IS NULL OR pages_read >= 0), ADD COLUMN IF NOT EXISTS total_pages INTEGER CHECK (total_pages IS NULL OR total_pages > 0)');
  return p;
}
export function normalizeIsbn(value: string) { return value.replace(/[\s-]/g, '').toUpperCase(); }
export function validIsbn(value: string) {
  const s = normalizeIsbn(value);
  if (/^\d{9}[\dX]$/.test(s)) return [...s].reduce((sum, c, i) => sum + (c === 'X' ? 10 : Number(c)) * (10 - i), 0) % 11 === 0;
  if (/^\d{13}$/.test(s)) return [...s].reduce((sum, c, i) => sum + Number(c) * (i % 2 ? 3 : 1), 0) % 10 === 0;
  return false;
}
