# Kurio — Marketplace de NFTs

Solução do [desafio frontend](https://github.com/junglegaming/frontend-challenge) seguindo o [layout no Figma](https://www.figma.com/design/Ff0SksUi7UFtPWUO8kyNtw/Frontend-Challenge?node-id=2-2): descoberta, compra e conta do colecionador em desktop e mobile, com API REST e eventos Socket.IO simulados por MSW.

- Aplicação publicada: https://kurio-marketplace-alpha.vercel.app
- Arquitetura, contratos e decisões: [ARCHITECTURE.md](ARCHITECTURE.md)
- Resultados do Lighthouse: [lighthouse/results.md](lighthouse/results.md)

## Stack

React 19, TypeScript (strict), Vite 7, TanStack Router (rotas por arquivo), TanStack Query, Axios, Tailwind CSS v4, shadcn/ui (Radix) adaptado aos tokens do Figma, MSW 2 (REST e Socket.IO via `@mswjs/socket.io-binding`), `socket.io-client`, Playwright e Lighthouse. Login social opcional com Clerk.

## Requisitos

- Node.js 20.19+ (desenvolvido com Node 24)
- pnpm 10 via Corepack (`corepack enable pnpm`)
- Google Chrome instalado, apenas para a auditoria Lighthouse

## Setup

```bash
corepack enable pnpm
pnpm install
pnpm dev
```

A aplicação abre em `http://localhost:5173` com a API simulada ativa. Nenhum backend ou serviço privado é necessário.

## Variáveis de ambiente

| Variável                     | Onde                          | Descrição                                                                                                                    |
| ---------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_MOCKING`           | `.env` (versionado)           | `enabled` liga o MSW. Vale para `dev`, `build`, `preview` e para o deploy.                                                   |
| `VITE_CLERK_PUBLISHABLE_KEY` | `.env.local` (não versionado) | Opcional. Habilita "Continuar com Google" via Clerk. Sem ela, os botões sociais ficam desabilitados e todo o resto funciona. |
| `VITE_API_URL`               | opcional                      | Base da API REST. Padrão: `/api`.                                                                                            |
| `VITE_REALTIME_URL`          | opcional                      | Origem do Socket.IO. Padrão: a mesma origem da página.                                                                       |

## Comandos

| Comando                | O que faz                                                        |
| ---------------------- | ---------------------------------------------------------------- |
| `pnpm dev`             | Desenvolvimento com mocks                                        |
| `pnpm build`           | Verificação de tipos (app, testes e configs) + build de produção |
| `pnpm preview`         | Serve o build de produção (com mocks)                            |
| `pnpm typecheck`       | Verificação de tipos                                             |
| `pnpm lint`            | ESLint                                                           |
| `pnpm format`          | Prettier                                                         |
| `pnpm test:e2e`        | Testes Playwright (sobe o dev server na porta 5180)              |
| `pnpm test:e2e:update` | Regera as baselines da regressão visual                          |
| `pnpm test:e2e:report` | Abre o relatório HTML do Playwright                              |
| `pnpm audit`           | Build + auditoria Lighthouse (3 medições por página e perfil)    |
| `pnpm audit:run`       | Auditoria sobre o build atual em `dist`                          |

## Credenciais fictícias

| Usuário    | E-mail             | Senha      |
| ---------- | ------------------ | ---------- |
| Ana Souza  | `ana@kurio.test`   | `kurio123` |
| Bruno Lima | `bruno@kurio.test` | `kurio456` |

Ana tem carteira principal cadastrada; Bruno não tem carteiras. Novas contas podem ser criadas em Cadastro. O banco simulado guarda apenas o hash SHA-256 das senhas.

Cupons: `KURIO10` (10%), `BEMVINDO5` (5%) e `LANCAMENTO20` (expirado).

## Cenários da API simulada

Os controles ficam no console do navegador, em `window.kurioMocks`. O cenário escolhido persiste no `localStorage` e vale para as próximas requisições.

```js
kurioMocks.scenarios
kurioMocks.setScenario('lento')
kurioMocks.reset()
```

`reset()` restaura o banco inicial (NFTs, usuários, carrinhos, favoritos, carteiras e pedidos), volta ao cenário `padrao` e recarrega a página.

| Cenário              | Efeito                                                                   |
| -------------------- | ------------------------------------------------------------------------ |
| `padrao`             | Sucesso com latência de 300 ms                                           |
| `lento`              | Todas as respostas com 3 s de latência (skeletons)                       |
| `latencia-variavel`  | Latências alternadas de 1,5 s, 200 ms e 800 ms (respostas fora de ordem) |
| `vazio`              | Catálogo e destaques sem resultados                                      |
| `sem-conexao`        | Falha de rede em todas as requisições                                    |
| `erro-servidor`      | HTTP 503 em todas as requisições                                         |
| `timeout`            | Requisições nunca respondem (o cliente estoura o timeout de 10 s)        |
| `sessao-expirada`    | Endpoints privados respondem 401                                         |
| `falha-favoritos`    | Favoritar/desfavoritar responde 503 (leitura funciona)                   |
| `carteira-recusada`  | Conexão do provedor de carteira responde 403                             |
| `pagamento-recusado` | Pedido criado termina recusado                                           |
| `timeout-pedido`     | O pedido é criado, mas a resposta chega após 12 s                        |

Eventos em tempo real (todos passam pelo cliente Socket.IO):

```js
kurioMocks.updateNft('nft-001', { price: '1.50' })
kurioMocks.updateNft('nft-001', { edition: '1/50', available: 0 })
kurioMocks.publishStaleNft('nft-001')
kurioMocks.replayLastEvent()
kurioMocks.dropRealtime()
```

## Reproduzindo os fluxos de falha

Entre com a Ana e, se preciso, adicione um NFT ao carrinho antes de cada roteiro.

- **Catálogo vazio, erro e recuperação**: `setScenario('vazio')` ou `setScenario('erro-servidor')` e recarregue a Início. Volte para `padrao` e use "Tentar novamente".
- **Respostas fora de ordem**: `setScenario('latencia-variavel')` e troque filtros rapidamente. O catálogo mostra sempre o resultado dos filtros atuais.
- **Sessão expirada**: `setScenario('sessao-expirada')` e navegue para Perfil ou Pagamento. O login abre sobre a tela, com o motivo, e devolve ao mesmo ponto.
- **Favorito com rollback**: `setScenario('falha-favoritos')` e clique em Favoritar. O coração volta ao estado anterior e um aviso é anunciado.
- **Cupom inválido ou expirado**: no Carrinho, aplique `INVALIDO` ou `LANCAMENTO20`.
- **Preço alterado durante a compra**: com o carrinho aberto, `updateNft('nft-001', { price: '1.50' })`. O aviso aparece e o resumo é atualizado. Com o modal "Revisar pedido" aberto, o botão vira "Confirmar novo total". Com `available: 0`, o pagamento fica bloqueado.
- **Pagamento recusado**: `setScenario('pagamento-recusado')` e pague. O carrinho é preservado e "Tentar novamente" cria uma nova tentativa.
- **Clique repetido**: clique várias vezes em "Pagar". Só um pedido é criado (chave de idempotência).
- **Timeout após criar o pedido**: `setScenario('timeout-pedido')` e pague. O cliente estoura o timeout, reenvia com a mesma chave e recupera o mesmo pedido.
- **Queda de conexão com pedido pendente**: pague e, enquanto o pedido estiver pendente, rode `dropRealtime()` ou recarregue a página. O estado é reconciliado sem nova compra.
- **Carteira recusada**: `setScenario('carteira-recusada')` e escolha um provedor no Pagamento.

## Testes Playwright

```bash
pnpm exec playwright install chromium
pnpm test:e2e
pnpm test:e2e:report
```

A suíte cobre os 12 cenários do desafio em `tests/e2e/01-*.spec.ts` a `12-*.spec.ts`, mais a regressão visual em `tests/e2e/visual.spec.ts` (Início, Detalhe, Carrinho e Pagamento). Projetos: `desktop` (1440×900, todos os testes) e `mobile` (Pixel 7, 390×844, testes marcados com `@mobile`). Cada teste usa um contexto novo do navegador, portanto um banco simulado próprio. Tempo e eventos são controlados por `page.clock`, pelos cenários do MSW e por `kurioMocks`. O relatório HTML fica em `playwright-report/`, com trace e screenshot das falhas.

As baselines visuais (`tests/e2e/visual.spec.ts-snapshots/*-win32.png`) foram geradas no Windows. Em outro sistema operacional, gere as suas com `pnpm test:e2e:update`, pois a renderização de fontes muda entre plataformas.

## Lighthouse

```bash
pnpm audit
```

O script `lighthouse/run.mjs` usa a configuração versionada em `lighthouse/config.mjs`. Ele sobe o `vite preview` do build de produção (mocks ativos, cenário padrão) e audita Início e Detalhe nos perfis mobile e desktop, três vezes cada. Saídas:

- `lighthouse/reports/*.html` e `*.json`: relatórios de cada medição
- `lighthouse/results.md` e `results.json`: medianas por categoria, LCP, CLS, TBT, versões e ambiente

Análise e justificativas em [ARCHITECTURE.md](ARCHITECTURE.md#performance-e-lighthouse).

## Deploy

O deploy é na Vercel, configurado em `vercel.json`: Vite, pnpm via Corepack, saída `dist` e rewrite de todas as rotas para `index.html`, para que o acesso direto e o refresh funcionem. Os mocks e o tempo real rodam no navegador. Para o login com Google, defina `VITE_CLERK_PUBLISHABLE_KEY` nas variáveis de ambiente do projeto na Vercel.

## Estrutura

```
src/
  api/          consultas e mutations (TanStack Query + Axios)
  components/   telas e componentes (ui/ = shadcn adaptado)
  hooks/        sessão, carrinho, favoritos, tempo real, checkout
  lib/          cliente Axios, sincronização em tempo real, utilitários
  mocks/        MSW: handlers REST, Socket.IO, banco local, cenários, fixtures
  routes/       rotas por arquivo (TanStack Router)
  types/        contratos compartilhados entre mocks e app
tests/e2e/      testes Playwright
lighthouse/     configuração, script e resultados da auditoria
```
