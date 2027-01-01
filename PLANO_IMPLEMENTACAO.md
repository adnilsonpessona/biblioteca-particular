# Plano de implementação — Biblioteca Particular

## 1. Objetivo

Criar uma aplicação web para controlar os livros do acervo pessoal, inicialmente acessada na rede/local do usuário e executável com Docker. O sistema deve organizar livros por situação de leitura, facilitar o cadastro pelo ISBN e guardar avaliações e datas opcionais. A arquitetura deve permitir publicação posterior na web sem reescrever as regras principais.

## 2. Escopo inicial

### Funcionalidades

- Cadastrar, consultar, editar e remover livros.
- Informar ISBN-10 ou ISBN-13 para pesquisar dados bibliográficos em uma API.
- Mostrar os dados encontrados para revisão antes de salvar; permitir completar ou corrigir campos quando a API não retornar tudo.
- Guardar título, autores, editora, ano de publicação, idioma, ISBN, descrição e capa, quando disponíveis.
- Classificar a situação como **Quero ler**, **Lendo** ou **Lido**.
- Avaliar de 1 a 5 estrelas, em incrementos de meia estrela (1, 1,5, 2… 5); a avaliação pode ficar vazia até o livro ser avaliado.
- Registrar opcionalmente data de início e término da leitura.
- Registrar opcionalmente local de compra e data de compra.
- Pesquisar por título, autor ou ISBN e filtrar por situação e avaliação.
- Exibir uma lista e uma visão em cartões com capa, título, autor e situação.

### Regras de negócio

- ISBN deve ser normalizado removendo hífens e espaços e validado conforme o formato ISBN-10/ISBN-13.
- Um mesmo ISBN não pode ser cadastrado duas vezes no acervo. Livros sem ISBN podem ser incluídos manualmente.
- A nota aceita apenas valores de 1 a 5 em passos de 0,5; situação e nota são conceitos separados.
- Datas de leitura e compra são opcionais. Se início e término forem informados, o término não pode anteceder o início.
- A troca de situação não deve apagar datas ou avaliação já informadas.
- A ausência de resposta da API não deve impedir cadastro manual.

## 3. Consulta de ISBN e capas

Implementar uma camada de integração substituível, começando pela Google Books API e considerando Open Library como segunda fonte ou alternativa. A aplicação deve:

1. Validar e normalizar o ISBN antes de consultar.
2. Consultar a fonte bibliográfica no servidor, sem expor chaves privadas no navegador caso uma fonte exija credencial.
3. Converter respostas externas para um modelo interno comum.
4. Apresentar os resultados para confirmação e edição pelo usuário antes de gravar.
5. Tratar ausência de resultado, indisponibilidade, limite de chamadas e campos incompletos com mensagens claras e opção de cadastro manual.

Para a capa, guardar a URL de origem e, se possível, fazer cópia local do arquivo em um diretório persistente do Docker. Isso reduz dependência de URLs externas e prepara a migração para armazenamento de objetos na hospedagem. Respeitar limites e condições de uso das fontes; não presumir que todas forneçam capa ou autorização para redistribuição.

## 4. Arquitetura sugerida

Começar com um monólito simples, com interface e API no mesmo projeto ou em serviços claramente separados, evitando complexidade de microsserviços. Uma opção prática é:

- **Frontend e backend:** Next.js com TypeScript, usando páginas/componentes React para a interface e Route Handlers para os endpoints HTTP. Isso mantém a aplicação em um único projeto e permite publicar como um serviço web único.
- **Banco:** PostgreSQL.
- **Acesso a dados:** ORM com migrações, como Prisma ou Drizzle; escolher um na etapa de base do projeto.
- **Imagens:** volume persistente local para capas, com uma interface de armazenamento que possa ser trocada por S3 compatível no futuro.
- **Empacotamento:** Docker Compose com serviços `app` e `db`; volume nomeado para dados do PostgreSQL e diretório persistente para capas.

Organizar o código por módulos de domínio (livros, integração bibliográfica e armazenamento de capas), mantendo validações e regras fora dos componentes de interface. As Route Handlers devem chamar esses módulos e não concentrar regras de negócio. Evitar dependência de caminhos locais absolutos e manter configuração por variáveis de ambiente.

### Modelo de dados inicial

**Book**

| Campo | Tipo / regra |
|---|---|
| id | identificador interno |
| isbn | texto normalizado, opcional, único quando preenchido |
| title | obrigatório |
| authors | um ou mais autores |
| publisher, publication_year, language, description | opcionais |
| cover_source_url, cover_storage_key | opcionais |
| reading_status | `TO_READ`, `READING` ou `READ` |
| rating | opcional; decimal em passos de 0,5 entre 1 e 5 |
| started_at, finished_at | opcionais |
| purchase_place, purchased_at | opcionais |
| created_at, updated_at | datas de auditoria |

Autores podem começar como uma lista armazenada junto ao livro ou como relação própria; escolher relação própria se busca/ordenação por autor for requisito desde o início. Guardar datas como datas locais (sem horário) quando o horário não tiver significado para o usuário.

## 5. Interface principal

- **Estante:** cartões de capa e alternância para tabela; filtros por situação, nota e busca textual.
- **Adicionar livro:** campo ISBN, ação de buscar, formulário preenchido com os dados retornados e opção de editar antes de salvar.
- **Detalhe/edição:** metadados, situação, avaliação por meia estrela, datas opcionais e informações da compra.
- **Estados vazios e erros:** orientar como adicionar manualmente, informar quando uma fonte externa falhar e permitir tentar novamente.

## 6. Etapas de implementação

### Etapa 1 — Base do projeto

- Definir estrutura do repositório, configuração de ambiente e convenções de código.
- Criar aplicação Next.js e Docker Compose para app e PostgreSQL.
- Criar migrações do esquema e persistência dos volumes.
- Adicionar instruções de inicialização, atualização e backup local.

### Etapa 2 — Acervo manual

- Implementar modelo, validações e operações de criar, listar, detalhar, editar e remover.
- Implementar situação, avaliação em meia estrela, datas opcionais e local/data da compra.
- Construir busca, filtros e visualizações da estante.

### Etapa 3 — ISBN e capa

- Implementar adaptador para a API escolhida e normalização dos dados.
- Construir fluxo de busca e confirmação/edição.
- Implementar armazenamento persistente de capas e fallback para capa indisponível.
- Tratar duplicidade, resultados ambíguos e falhas externas.

### Etapa 4 — Acabamento e preparação para web

- Revisar acessibilidade, responsividade, mensagens e validações.
- Configurar logs, health check e gestão de erros.
- Documentar variáveis de ambiente, migrações e backup/restauração.
- Preparar autenticação e configuração segura para publicação, com HTTPS e armazenamento persistente externo.

## 7. Execução local e publicação futura

No uso local, `docker compose up` deve iniciar a aplicação e o banco; dados e capas ficam em volumes persistentes, independentes do ciclo de vida dos containers. Incluir `.env.example` sem segredos e nunca armazenar credenciais da API em código.

Na publicação web, usar banco gerenciado ou PostgreSQL persistente, armazenamento de objetos para capas, HTTPS, backups automáticos e variáveis/secrets do ambiente. Como a aplicação será acessível pela internet, implementar autenticação antes de expor o acervo; para uso estritamente pessoal, uma conta única é suficiente no primeiro momento. Não amarrar a aplicação a um host ou provedor específico.

## 8. Critérios de aceite do MVP

- É possível subir a aplicação localmente com Docker e os dados permanecem após reiniciar os containers.
- O usuário consegue cadastrar um livro manualmente e por ISBN, revisar os dados encontrados e corrigir campos antes de salvar.
- ISBN inválido e ISBN já existente recebem feedback claro.
- Livros podem ser organizados nas três situações e encontrados por busca e filtros.
- A avaliação aceita meia estrela dentro da faixa definida.
- Datas e dados de compra podem ser omitidos; quando informados, são validados.
- Falha ou ausência de dados na fonte de ISBN não bloqueia o cadastro manual.
- Capas persistem entre reinicializações quando armazenadas localmente.
- Há instruções documentadas para iniciar o ambiente e fazer backup/restaurar o banco.

## 9. Decisões a confirmar durante a implementação

- Preferência de stack, caso já exista uma escolha no ambiente do usuário.
- Se o acervo será exclusivamente pessoal ou poderá ter vários usuários.
- Se a avaliação deve ser permitida apenas para livros marcados como lidos ou em qualquer situação.
- Fonte principal de metadados e política de cache/armazenamento de capas conforme os termos da API escolhida.
