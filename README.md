# Entrelinhas — Biblioteca Particular

MVP em Next.js + TypeScript, com PostgreSQL e busca de metadados/capas pela Google Books API.

## Iniciar com Docker

Com Docker Desktop instalado e em execução:

```bash
docker compose up --build
```

A aplicação fica disponível em <http://localhost:3000>. O banco usa o volume `biblioteca_data`, que preserva os livros após reiniciar os containers.

### Login com Google

1. Crie um cliente OAuth do tipo **Aplicativo da Web** no Google Cloud Console.
2. Cadastre `http://localhost:3000` como origem JavaScript autorizada e `http://localhost:3000/api/auth/callback/google` como URI de redirecionamento autorizado.
3. Copie `.env.example` para `.env` e preencha `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` e `AUTH_SECRET`.
4. Defina `AUTH_ALLOWED_EMAIL` com o Gmail que terá acesso à biblioteca. Esse limite é recomendado para um acervo pessoal.
5. Execute novamente `docker compose up --build -d`.

O login usa Google OAuth através do Auth.js. A aplicação pede autenticação Google; não recebe nem armazena a senha da conta.

## Iniciar o Next.js localmente

É necessário ter Node.js 22+ e PostgreSQL 16+ disponíveis. Crie o banco e usuário conforme `.env.example`, copie o exemplo para `.env.local` e execute:

```bash
npm install
npm run dev
```

A tabela é criada automaticamente na primeira chamada à API. O endereço de conexão pode ser alterado em `DATABASE_URL`.

## Recursos disponíveis

- Cadastro manual ou preenchido por ISBN-10/ISBN-13, com revisão dos dados encontrados.
- Sinopse editável no cadastro e na edição do livro.
- Login Google OAuth, proteção das páginas e endpoints do acervo, com opção de limitar a um Gmail específico.
- Busca por título, autor ou ISBN; filtros Quero ler, Lendo e Lidos.
- Avaliação de 1 a 5 estrelas em meios pontos.
- Datas de início/término, local/data da compra, edição e remoção.
- Interface responsiva e mensagens para ISBN inválido, duplicidade e falha de consulta.

## Observações

As capas são exibidas pela URL retornada pelo Google Books; o MVP ainda não faz cópia local da imagem. A API não exige chave para a consulta usada aqui, mas pode limitar chamadas. O projeto não inclui autenticação; mantenha-o em ambiente local até implementar autenticação e configuração segura para acesso pela internet.
