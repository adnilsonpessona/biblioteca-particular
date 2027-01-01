import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export async function requireAuth() {
  const session = await auth();
  return session?.user ? null : NextResponse.json({ error: 'Faça login para acessar a biblioteca.' }, { status: 401 });
}
