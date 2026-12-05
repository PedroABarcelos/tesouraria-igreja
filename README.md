# Tesouraria — Controle de Caixa para Igreja Local

Aplicação React + Supabase para registrar entradas e saídas, acompanhar o caixa e gerar prestações de contas mensais.

## Configuração

1. Crie um projeto no Supabase.
2. Execute `schema.sql` no **SQL Editor** do Supabase.
3. Em **Authentication > Users**, cadastre manualmente os usuários autorizados.
4. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Execute `npm install` e `npm run dev`.

## Produção

```bash
npm run build
```

O resultado estático é gerado na pasta `dist`. As três tabelas usam RLS e aceitam operações somente de usuários autenticados.
