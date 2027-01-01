'use client';

import { signIn } from 'next-auth/react';
import { BookOpen, LogIn } from 'lucide-react';

export default function LoginPage() {
  return <main className="login-shell"><section className="login-card"><div className="login-mark"><BookOpen size={27}/></div><div className="eyebrow">SUA BIBLIOTECA PESSOAL</div><h1>Entrelinhas<span>.</span></h1><p>Entre para cuidar da sua estante e acompanhar cada leitura.</p><button className="google-button" onClick={()=>signIn('google',{redirectTo:'/'})}><GoogleMark/> Continuar com Google</button><small>Use sua conta Google para entrar.</small></section></main>;
}

function GoogleMark() {
  return <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.7-5.1c-1.8 1.2-4.1 1.9-6.8 1.9-5.2 0-9.7-3.5-11.3-8.2H5.8v5.2A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.7 27.8a12 12 0 0 1 0-7.6V15H5.8a20 20 0 0 0 0 18l6.9-5.2Z"/><path fill="#EA4335" d="M24 12c3 0 5.8 1 7.9 3.1l5.9-5.9A19.7 19.7 0 0 0 24 4 20 20 0 0 0 5.8 15l6.9 5.2C14.3 15.5 18.8 12 24 12Z"/></svg>;
}
