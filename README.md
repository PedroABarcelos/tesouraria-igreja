<div align="center">
  <img src="public/clareza-icon.svg" alt="Clareza" width="92" />

  # Clareza — Gestão Financeira

  **Controle de caixa, conciliação e prestação de contas para igrejas e organizações.**

  [![Publicar no GitHub Pages](https://github.com/PedroABarcelos/tesouraria-igreja/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/PedroABarcelos/tesouraria-igreja/actions/workflows/deploy-pages.yml)
  ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
  ![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Database%20%2B%20Storage-3FCF8E?logo=supabase&logoColor=white)
  ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)

  [**Abrir a plataforma**](https://pedroabarcelos.github.io/tesouraria-igreja/) · [Ver código](https://github.com/PedroABarcelos/tesouraria-igreja)
</div>

## Visão geral

O **Clareza** é uma plataforma web responsiva para administrar entradas, saídas, comprovantes e prestações de contas. A interface foi desenhada para uso diário por tesoureiros e lideranças, com foco em segurança, organização e transparência.

A instalação atual atende uma organização por projeto Supabase. Nome, identificação, endereço, responsáveis e data de início são configuráveis, permitindo reutilizar a solução para diferentes igrejas sem alterar o código.

## Principais recursos

- Dashboard executivo com saldo, receitas, despesas e gráficos.
- Livro-caixa com busca e filtros por período, tipo, categoria e forma de pagamento.
- Visão consolidada de todo o histórico, incluindo totais filtrados por pagamento.
- Upload privado de imagens, PDFs, DOC e DOCX com limite de 10 MB.
- Links temporários assinados para abrir comprovantes sem torná-los públicos.
- Relatório institucional A4 com resumo executivo, percentuais, meios de pagamento, demonstrativo analítico e assinaturas.
- Períodos limitados à data de início da organização.
- Categorias personalizáveis e alteração segura de senha.
- Login restrito, sem cadastro público.
- Progressive Web App instalável no Android.

## Arquitetura e segurança

| Camada | Tecnologias |
| --- | --- |
| Interface | React 19, Vite, TypeScript e Tailwind CSS |
| Visualização | Lucide React e Recharts |
| Dados | Supabase Postgres |
| Arquivos | Supabase Storage com bucket privado |
| Identidade | Supabase Auth |
| Publicação | GitHub Actions e GitHub Pages |

As tabelas usam Row Level Security e só aceitam operações de usuários autenticados. O bucket `comprovantes` é privado; arquivos são acessados por URLs assinadas com validade curta. Arquivos `.env.local`, senhas e chaves administrativas não são versionados.

## Configuração do banco

### Projeto novo

Execute [`schema.sql`](schema.sql) no **SQL Editor** do Supabase. O arquivo cria tabelas, índices, RLS, categorias iniciais e o armazenamento privado.

### Projeto criado na versão anterior

Execute uma única vez [`migration_v2.sql`](migration_v2.sql). A migração preserva os dados existentes e adiciona:

- dados institucionais e responsáveis;
- data de início da operação;
- bucket privado e políticas dos comprovantes.

### Permissões de acesso

Execute também [`migration_v3.sql`](migration_v3.sql). Se já existir uma única conta confirmada com senha, ela recebe o perfil de tesoureiro. Em uma instalação nova, crie e confirme essa conta antes de executar a migração.

Se já houver várias contas, execute primeiro o bloco inicial da migração, da criação da tabela de perfis até a política `clareza_perfil_proprio`, em uma transação própria. Em seguida, atribua a função ao tesoureiro pelo UUID da conta em **Authentication → Users** e execute a migração completa.

Crie a conta do pastor em **Authentication → Users** e cadastre seu UUID no SQL Editor. Use `pastor` para consulta ou `tesoureiro` para edição.

```sql
insert into public.perfis_financeiros (usuario_id, perfil)
values ('UUID_DA_CONTA', 'pastor');
```

O pastor tem acesso ao painel e aos relatórios. O livro-caixa, os comprovantes e as configurações são reservados ao tesoureiro. Contas sem perfil aguardam atribuição.

## Executar localmente

```bash
git clone https://github.com/PedroABarcelos/tesouraria-igreja.git
cd tesouraria-igreja
npm install
```

Copie `.env.example` para `.env.local` e informe as variáveis públicas do projeto:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICA
```

```bash
npm run dev      # desenvolvimento
npm run build    # validação e build de produção
npm run preview  # prévia da build
npm run lint     # qualidade do código
```

## Estrutura

```text
├── .github/workflows/       # publicação automática
├── public/                  # ícone e manifesto PWA
├── src/
│   ├── components/          # layout, formulário e UI
│   ├── contexts/            # autenticação, dados e notificações
│   ├── lib/                 # Supabase, períodos e formatação
│   └── pages/               # painel, livro-caixa, relatório e configurações
├── migration_v2.sql         # atualização de instalações existentes
└── schema.sql               # instalação completa do banco
```

## Publicação e Android

Cada push na branch `main` compila e publica automaticamente em:

**https://pedroabarcelos.github.io/tesouraria-igreja/**

No Android, abra o endereço no Chrome e escolha **Menu → Instalar app** ou **Adicionar à tela inicial**.

---

<div align="center">
  <strong>Clareza Gestão Financeira</strong><br />
  Tecnologia para organizações responsáveis.
</div>
