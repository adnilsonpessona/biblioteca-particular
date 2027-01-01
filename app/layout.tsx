import type { Metadata } from 'next';
import { Providers } from './providers';
import './globals.css';
import './skoob-theme.css';
export const metadata: Metadata = { title: 'Minha Biblioteca', description: 'Sua estante pessoal, organizada do seu jeito.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body><Providers>{children}</Providers></body></html>; }
