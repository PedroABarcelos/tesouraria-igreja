<div align="center">
  <img src="public/brand/balm-church-poster.jpeg" alt="BALM Church — Cura para quem chegou cansado" width="260" />

  # BALM Church — Tesouraria

  **Controle de caixa e prestação de contas simples, seguro e transparente.**

  [![Publicar no GitHub Pages](https://github.com/PedroABarcelos/tesouraria-igreja/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/PedroABarcelos/tesouraria-igreja/actions/workflows/deploy-pages.yml)
  ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
  ![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Database-3FCF8E?logo=supabase&logoColor=white)
  ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)

  [**Abrir o aplicativo**](https://pedroabarcelos.github.io/tesouraria-igreja/) · [Ver código](https://github.com/PedroABarcelos/tesouraria-igreja)
</div>

## Sobre o projeto

Aplicação web responsiva criada para a tesouraria da **BALM Church**. Ela organiza entradas e saídas, apresenta a situação do caixa em tempo real e gera uma prestação de contas mensal pronta para impressão ou PDF.

O sistema foi pensado para funcionar bem no computador e no celular. No Android, pode ser instalado pela opção **Adicionar à tela inicial** do Google Chrome e usado como um aplicativo independente.

## Funcionalidades

- Login protegido com e-mail e senha pelo Supabase Auth, sem cadastro público.
- Dashboard com saldo atual, totais do mês, gráficos e movimentações recentes.
- Lançamento rápido de entradas e saídas, com categorias, forma de pagamento e comprovante.
- Livro-caixa completo com filtros, busca, edição e exclusão confirmada.
- Prestação de contas mensal por categoria, saldo anterior e saldo final.
- Relatório A4 com identidade da igreja e linhas de assinatura para pastor e tesoureiro.
- Gerenciamento de categorias e nome da igreja.
- Alteração de senha pelo próprio usuário autenticado.
- Interface mobile-first, notificações e estados de carregamento.
- Instalação no celular como Progressive Web App (PWA).

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Interface | React 19, Vite, TypeScript, Tailwind CSS |
| Ícones e gráficos | Lucide React, Recharts |
| Backend | Supabase Database e Supabase Auth |
| Segurança | Row Level Security (RLS) em todas as tabelas |
| Publicação | GitHub Actions e GitHub Pages |

## Segurança e acesso

Os usuários são criados manualmente pelo administrador no painel do Supabase. Não existe botão público de cadastro. As tabelas `categorias`, `lancamentos` e `configuracoes` têm RLS habilitada e só aceitam operações de usuários autenticados.

As variáveis usadas no navegador são a URL do projeto e a chave **publishable** do Supabase. Elas identificam o projeto, mas não substituem autenticação nem contornam as políticas RLS. Chaves administrativas, senhas e o arquivo `.env.local` nunca devem ser enviados ao repositório.

## Executar localmente

### Pré-requisitos

- Node.js 24 ou superior
- Uma conta e um projeto no Supabase

### Configuração

```bash
git clone https://github.com/PedroABarcelos/tesouraria-igreja.git
cd tesouraria-igreja
npm install
```

1. No Supabase, abra o **SQL Editor** e execute o arquivo [`schema.sql`](schema.sql).
2. Em **Authentication → Users**, crie manualmente os usuários autorizados.
3. Copie `.env.example` para `.env.local`.
4. Preencha as variáveis públicas do projeto:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICA
```

5. Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

## Comandos disponíveis

```bash
npm run dev      # ambiente de desenvolvimento
npm run build    # valida os tipos e gera a versão de produção
npm run preview  # visualiza a versão de produção localmente
npm run lint     # verifica a qualidade do código
```

## Estrutura principal

```text
tesouraria-igreja/
├── .github/workflows/       # publicação automática no GitHub Pages
├── public/                  # marca, ícone e manifesto PWA
├── src/
│   ├── components/          # layout, formulário e elementos reutilizáveis
│   ├── contexts/            # autenticação, dados e notificações
│   ├── lib/                 # cliente Supabase e formatação
│   ├── pages/               # dashboard, livro-caixa, relatório e configurações
│   ├── App.tsx              # rotas protegidas
│   └── main.tsx             # inicialização da aplicação
├── .env.example             # modelo das variáveis de ambiente
└── schema.sql               # banco de dados, políticas RLS e categorias iniciais
```

## Publicação

Cada envio para a branch `main` executa o workflow **Publicar no GitHub Pages**. Ele instala as dependências, valida e compila o projeto, envia o conteúdo de `dist` e publica automaticamente em:

**https://pedroabarcelos.github.io/tesouraria-igreja/**

As variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` precisam estar cadastradas em **Settings → Secrets and variables → Actions → Variables** no GitHub.

## Uso no Android

1. Abra o [aplicativo publicado](https://pedroabarcelos.github.io/tesouraria-igreja/) no Google Chrome.
2. Toque no menu de três pontos.
3. Escolha **Adicionar à tela inicial** ou **Instalar app**.
4. Confirme. O ícone da BALM aparecerá junto aos outros aplicativos.

---

<div align="center">
  Desenvolvido para a <strong>BALM Church</strong><br />
  <em>Cura para quem chegou cansado.</em>
</div>
