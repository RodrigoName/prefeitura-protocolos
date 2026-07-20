# Vale Verde — Sistema de Protocolos e Ouvidoria

Projeto de portfólio que simula um **sistema municipal de Protocolos e Ouvidoria**, inspirado nos sistemas usados por prefeituras para receber e acompanhar reclamações, denúncias, sugestões, elogios e pedidos de serviço dos cidadãos.

> **Vale Verde é um município fictício.** Este projeto não representa nenhuma prefeitura real — foi criado para demonstrar, em portfólio, a construção de um sistema de workflow governamental completo (frontend, backend, autenticação e banco de dados).

**Autor:** Rodrigo Ferreira da Silva

---

## ✨ Principais funcionalidades

- **Abertura de protocolo pelo cidadão**, com tipo (reclamação, denúncia, sugestão, elogio, pedido de informação, solicitação de serviço), categoria/setor, descrição, local, anexos e opção de registro anônimo.
- **Upload de anexos** (PDF, DOC/DOCX, JPG, PNG, WEBP) associados ao protocolo, servidos por uma rota própria (não ficam expostos como arquivo estático).
- **Consulta pública de andamento** pelo número do protocolo, com linha do tempo completa do histórico de status.
- **Workflow de status controlado**: `Aberto → Em análise → Em andamento → Concluído / Indeferido → Arquivado`, com transições válidas definidas no backend (não é possível pular etapas arbitrariamente).
- **Painel administrativo protegido por login**, com:
  - Dashboard com métricas (total, por status, por tipo, últimos 30 dias);
  - Listagem de protocolos com filtros (status, tipo, busca textual) e paginação;
  - Página de detalhe com histórico, anexos, atualização de status (com observação visível ao cidadão) e definição de prioridade/setor responsável.
- **Autenticação de administrador** via sessão assinada (JWT em cookie `httpOnly`), protegida por *proxy* (middleware) do Next.js.

## 🛠️ Stack técnica

| Camada         | Tecnologia |
|----------------|------------|
| Framework      | [Next.js 16](https://nextjs.org/) (App Router, Server Actions, Turbopack) |
| Linguagem      | TypeScript |
| Estilo         | Tailwind CSS v4, com tokens de design próprios (cores, tipografia) |
| Tipografia     | Fraunces (títulos) + IBM Plex Sans (texto) + IBM Plex Mono (números de protocolo), self-hosted via `@fontsource` |
| Banco de dados | SQLite, via módulo nativo `node:sqlite` do Node.js — **sem dependências externas de binário** (não usa Prisma/better-sqlite3) |
| Autenticação   | JWT assinado (`jose`) + `bcryptjs` para hash de senha |
| Validação      | `zod` |

Não há serviços externos, chaves de API pagas nem infraestrutura de nuvem necessária — o projeto roda inteiramente local com `npm run dev`.

## 🚀 Como rodar localmente

Pré-requisito: **Node.js 22 ou superior** (o projeto usa `node:sqlite`, disponível a partir do Node 22).

```bash
# 1. Instalar dependências
npm install

# 2. Copiar variáveis de ambiente (opcional em dev, recomendado em produção)
cp .env.example .env.local

# 3. Popular o banco com um administrador de demonstração e protocolos de exemplo
npm run seed

# 4. Rodar em modo desenvolvimento
npm run dev
```

Acesse:
- **http://localhost:3000** — portal do cidadão
- **http://localhost:3000/login** — painel administrativo

### Credenciais de demonstração (criadas pelo `npm run seed`)

```
E-mail: admin@valeverde.gov.br
Senha:  mudar123
```

> Troque essas credenciais e a variável `AUTH_SECRET` antes de qualquer uso além de demonstração.

### Build de produção

```bash
npm run build
npm run start
```

## 🗂️ Estrutura do projeto

```
src/
  app/
    page.tsx                        # Home (busca de protocolo + transparência)
    novo-protocolo/                 # Formulário de abertura de protocolo
    consultar/                      # Consulta pública por número de protocolo
    protocolo-registrado/           # Página de confirmação
    anexos/[...caminho]/route.ts    # Serve os anexos enviados pelos cidadãos
    login/                          # Login administrativo
    admin/                          # Painel (protegido por proxy.ts)
      protocolos/                  # Listagem e detalhe/workflow
  components/                       # UI compartilhada (selo, status, linha do tempo)
  lib/                              # Banco de dados, regras de negócio, auth, upload
  proxy.ts                          # Protege as rotas /admin (antigo middleware.ts)
scripts/
  seed.mjs                          # Cria admin + protocolos de exemplo
```

## 📌 Decisões de arquitetura (e por quê)

- **`node:sqlite` em vez de Prisma/better-sqlite3**: elimina a necessidade de baixar binários nativos externos, tornando o projeto mais simples de clonar e rodar em qualquer ambiente com Node 22+.
- **Anexos servidos por Route Handler, não por `/public`**: arquivos enviados pelos cidadãos em tempo de execução não ficam expostos como assets estáticos genéricos; a rota valida o caminho (evita *path traversal*) e define o `Content-Type` correto por extensão.
- **Fluxo de status como máquina de estados no backend** (`FLUXO_STATUS` em `src/lib/types.ts`): a transição de status é validada no servidor, não apenas na interface — um administrador não consegue, por exemplo, mover um protocolo `ARQUIVADO` de volta para `ABERTO` pela API/formulário.
- **Sessão via JWT em cookie `httpOnly`**, verificada tanto no `proxy.ts` (bloqueio de rota) quanto nas Server Actions (autorização por ação).

## ⚠️ Limitações conhecidas (projeto de portfólio)

- Os anexos são gravados no disco local (`/uploads`), o que **não persiste** em plataformas serverless com sistema de arquivos efêmero (ex.: Vercel). Para produção real, o ideal seria usar um serviço de armazenamento de objetos (S3, R2, Cloudinary etc.).
- O banco SQLite é um arquivo local (`/data/app.db`) — adequado para demonstração; um sistema real de grande porte usaria PostgreSQL/MySQL com um serviço gerenciado.
- Não há recuperação de senha, múltiplos papéis de administrador nem auditoria detalhada de acesso — fora do escopo de uma demonstração de portfólio.

## 📄 Licença

Projeto de portfólio de uso livre para fins de estudo e demonstração.
