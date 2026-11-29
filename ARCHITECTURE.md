# Arquitetura

## Visão geral

A aplicação é uma SPA (Vite + React). As camadas, da interface até a rede:

```
routes/ (TanStack Router) ──► components/ ──► hooks/ ──► api/ (queryOptions + mutations)
                                                          │
                                                          ▼
                                     lib/api.ts (instância Axios, interceptors)
                                                          │
                               ┌──────────────────────────┴─────────────────┐
                               ▼                                            ▼
                    MSW (service worker)                       socket.io-client (WebSocket)
                    mocks/handlers/*.ts                        mocks/realtime.ts (MSW ws + socket.io-binding)
                               └──────────── mocks/db.ts (localStorage) ────┘
```

- `src/types/api.ts` concentra os contratos (entidades, inputs, erros e eventos), usados tanto pelos handlers do MSW quanto pela aplicação.
- Componentes, hooks e o cliente Axios não contêm dados fictícios nem caminhos alternativos de negócio. Todo dado vem da rede, interceptada pelo MSW na camada de service worker.
- Valores em ETH trafegam como strings decimais. Os cálculos do mock usam `BigInt` com 18 casas (`mocks/eth.ts`), e o cliente só formata strings recebidas da API.

## Rotas

| Rota                              | Tela                         | Acesso                                   |
| --------------------------------- | ---------------------------- | ---------------------------------------- |
| `/`                               | Início (destaques, catálogo) | público                                  |
| `/mercado/$nftId`                 | Detalhe do NFT               | público                                  |
| `/carrinho`                       | Carrinho                     | público (visitante tem carrinho próprio) |
| `/pagamento`                      | Pagamento                    | privado                                  |
| `/pedidos/$orderId`               | Confirmação/recibo           | privado                                  |
| `/login`, `/cadastro`             | Autenticação                 | público                                  |
| `/perfil`, `/carteiras`           | Conta                        | privado                                  |
| `/sso-callback`, `/sso-concluido` | Retorno do OAuth (Clerk)     | público                                  |
| qualquer outra                    | 404 (`notFoundComponent`)    | —                                        |

Busca, filtros, ordenação, aba e página da Início ficam nos search params (`lib/catalog-search.ts`), validados pelo router. Por isso sobrevivem a refresh e ao histórico. Mudar um filtro remove `pagina`. A digitação na busca usa `replace` para não criar uma entrada de histórico por tecla.

As rotas privadas são protegidas em dois pontos:

1. **`beforeLoad` (`lib/require-auth.ts`)**, na carga inicial: revalida a sessão e redireciona para `/login?redirect=...`.
2. **`useBlocker` no `GlobalAuthDialog`**, na navegação interna: bloqueia a navegação, abre o login sobre a tela atual e, depois de entrar, segue para o destino.

## Contratos REST

Base `/api`. Os erros seguem `ApiError { code, message, fields? }`. Em `fields`, cada mensagem fica associada ao nome do campo e é exibida junto do input correspondente.

| Código HTTP | `code`                | Uso                                                                          |
| ----------- | --------------------- | ---------------------------------------------------------------------------- |
| 400         | `VALIDATION_ERROR`    | Dados inválidos (com `fields`)                                               |
| 401         | `UNAUTHORIZED`        | Sem sessão ou sessão expirada                                                |
| 403         | `FORBIDDEN`           | Carteira recusou a conexão                                                   |
| 404         | `NOT_FOUND`           | Recurso inexistente (inclui pedido de outro usuário)                         |
| 409         | `CONFLICT`            | E-mail/usuário em uso, disponibilidade, idempotência, pagamento em andamento |
| 409         | `QUOTE_CHANGED`       | Total enviado diferente da cotação atual                                     |
| 503         | `SERVICE_UNAVAILABLE` | Falha transitória                                                            |

| Recurso   | Endpoint                                                                                                 | Observações                                                                                                                                                            |
| --------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sessão    | `POST /auth/register`, `POST /auth/login`, `POST /auth/social`, `POST /auth/logout`, `GET /auth/session` | Token opaco (Bearer). Sessão de 30 min. `GET /auth/session` responde 401 sem sessão válida, e o cliente trata como visitante.                                          |
| NFTs      | `GET /nfts?q&categories&networks&minPrice&maxPrice&tab&sort&page&pageSize`                               | Retorna `{ items, page, pageSize, total, totalPages, facets }`                                                                                                         |
|           | `GET /nfts/:id`, `GET /nfts/:id/related`, `GET /highlights`                                              | 404 para id inexistente                                                                                                                                                |
| Favoritos | `GET /favorites`, `POST /favorites`, `DELETE /favorites/:nftId`                                          | Privados; retornam `{ nftIds }`                                                                                                                                        |
| Carrinho  | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id`                       | Usuário via token; visitante via header `X-Cart-Id`. Toda resposta é o carrinho completo com `quote`.                                                                  |
| Cotação   | `PUT /cart/coupon`, `DELETE /cart/coupon`                                                                | `quote = { subtotal, discount, networkFee, total }` calculado no servidor. Cupom inválido/expirado → 400 com `fields.code`. Quantidade acima da disponibilidade → 409. |
|           | `POST /cart/merge`                                                                                       | Soma o carrinho do visitante ao do usuário no login, limitado à disponibilidade                                                                                        |
| Pedidos   | `POST /orders`                                                                                           | Header `Idempotency-Key` obrigatório. Corpo `{ buyer, provider, quoteTotal }`. Revalida estoque e cotação.                                                             |
|           | `GET /orders/:id`                                                                                        | Estado (`pendente`, `confirmado`, `recusado`) e snapshot do recibo                                                                                                     |
| Perfil    | `GET /profile`, `PUT /profile`, `PUT /profile/password`                                                  | Avatar como data URL (WebP 256 px). Senha atual incorreta → 400 em `fields.currentPassword`.                                                                           |
| Carteiras | `GET /wallets`, `PUT /wallets/:slot`                                                                     | `slot` = `principal` ou `secundaria`                                                                                                                                   |
|           | `POST /wallet/connection`, `DELETE /wallet/connection`                                                   | Simulação de conexão e desconexão do provedor                                                                                                                          |

**Idempotência dos pedidos**

- Mesma chave + mesmo payload: devolve o mesmo pedido.
- Mesma chave + payload diferente: 409.
- Outra chave enquanto existe pedido pendente do usuário: 409.

O cliente persiste a tentativa (chave + payload) em `localStorage` (`kurio:checkout-attempt:<userId>`) enquanto o resultado é desconhecido (timeout, falha de rede, 5xx). Assim, um clique repetido, um reenvio ou um refresh recuperam o mesmo pedido. A tentativa é descartada quando o pedido termina ou em erro 4xx.

## Eventos Socket.IO

Envelope: `{ id, type, resourceId, version, emittedAt, data }`.

| Evento          | `data`                             | Destino                                            |
| --------------- | ---------------------------------- | -------------------------------------------------- |
| `nft.updated`   | `{ id, price, editions, version }` | Todas as conexões                                  |
| `order.updated` | pedido completo                    | Somente as conexões autenticadas do dono do pedido |

Ao conectar e a cada troca de sessão, o cliente emite `session` com o token. O servidor simulado associa a conexão ao usuário, e eventos de pedido nunca chegam a outra sessão. O socket é criado uma vez no root (`hooks/use-realtime.ts`) e desconectado ao desmontar.

## Estado e cache (TanStack Query)

**Padrões globais**: `staleTime` de 30 s, `retry: 1` (sem retry para 404 em detalhe, relacionados e pedido) e sem refetch ao focar a janela. O Axios tem timeout de 10 s.

**Chaves**: `['nfts', 'list', params]`, `['nfts', 'detail', id]`, `['session']`, `['cart']`, `['favorites', userId]`, `['profile']`, `['wallets']`, `['orders', id]`.

- Os parâmetros fazem parte da chave, então resultados de filtros diferentes não se misturam.
- Os favoritos incluem o `userId`.

**Respostas obsoletas**: toda `queryFn` repassa o `signal` ao Axios. Quando os parâmetros mudam, a requisição anterior é cancelada. Além disso, o Query só aplica o resultado da chave atual. O catálogo usa `placeholderData` (resultado anterior esmaecido, `aria-busy`) durante a nova busca.

**Mutations**:

- As do carrinho gravam no cache o carrinho retornado pela API e rodam em fila (`scope: { id: 'cart' }`), para que respostas fora de ordem não sobrescrevam um estado mais novo.
- Perfil e carteiras atualizam o cache com a resposta.

**Atualização otimista**: favoritos (`hooks/use-favorite.ts`).

- O `onMutate` altera o cache.
- Em falha, há rollback só do item afetado e um aviso anunciado por leitores de tela.
- A invalidação acontece quando termina a última mutation pendente, para evitar que um refetch intermediário desfaça cliques seguintes.

**Isolamento por usuário**: login, logout, troca de usuário e expiração chamam `clearPrivateQueries`, que remove todas as consultas privadas (exceto catálogo e sessão) e reinicia o carrinho. O socket reemite `session`, e avisos do carrinho são limpos.

### Sessão

- O token fica em `localStorage` e é enviado no header `Authorization` pelo interceptor.
- Após um refresh, a sessão é recuperada com `GET /auth/session`.
- Um 401 com token presente limpa o token e dispara `kurio:session-expired`. Um timer baseado em `expiresAt` faz o mesmo sem depender de requisição.
- Na expiração, o login abre sobre a tela atual com o motivo e o `redirect` da rota. Em rota privada, o checkout continua após o novo login.

### Carrinho

- O servidor é a fonte da verdade. O cliente nunca calcula totais.
- O visitante tem um carrinho identificado por um uuid (`kurio:cart-id`).
- No login, uma marca `kurio:cart-merge-pending` faz o próximo `cartQuery` chamar `POST /cart/merge` no lugar do `GET`. Se o merge falhar, a marca permanece e a busca seguinte tenta de novo.
- A quantidade é limitada pela disponibilidade da edição: o stepper respeita `available`, e a API responde 409 se for ultrapassada.

### Reconciliação REST × Socket.IO

`lib/realtime-sync.ts` processa os eventos assim:

- **Duplicatas e eventos antigos**: descarta `id` repetido (últimos 500) e qualquer `version` menor ou igual à última vista para o mesmo recurso.
- **`nft.updated`**: aplica o patch no cache somente se a `version` for maior que a do cache (detalhe, listas, relacionados e destaques). Se o NFT estiver no carrinho, mostra um aviso (`role=status`) e invalida o carrinho. A cotação vem sempre do REST.
- **`order.updated`**: só atualiza um pedido que já esteja no cache e seja mais novo. Pedidos confirmados e recusados são terminais.
- **Reconexão**: invalida catálogo, carrinho e pedidos, reconciliando com o REST o que mudou durante a queda.
- **Fallback**: enquanto um pedido está pendente, `GET /orders/:id` é consultado a cada 10 s caso o evento se perca.

**No checkout**, o modal de revisão guarda o total revisado. Se o carrinho mudar (evento ou `409 QUOTE_CHANGED`):

- o botão Pagar vira "Confirmar novo total";
- um item sem disponibilidade bloqueia o pagamento;
- o servidor também recusa um `quoteTotal` desatualizado.

## Mocks (MSW)

- **Ativação**: o MSW é ativado por `VITE_API_MOCKING=enabled` (versionado em `.env`), inclusive no build de produção e no deploy. O render espera `worker.start()` para que nenhuma requisição escape do mock.
- **Banco**: `mocks/db.ts`, persistido em `localStorage` (`kurio:mock-db`) com `schemaVersion` (dados antigos são descartados quando as fixtures mudam). Catálogo, favoritos, carrinho, perfil, carteiras e pedidos compartilham esse banco. Mudanças no catálogo feitas por `kurioMocks.updateNft` alteram o banco e publicam `nft.updated`, mantendo REST e eventos coerentes.
- **Fixtures**: 36 NFTs em 9 categorias e 3 redes (8 com nomes e preços do Figma) e 2 usuários. As senhas ficam só como hash SHA-256.
- **Cenários**: em `mocks/scenario.ts`, persistidos em `localStorage`. A lista e o roteiro de cada um estão no README.
- **Liquidação de pedidos**:
  - Um pedido criado fica `pendente` por cerca de 2 s e então é confirmado ou recusado.
  - Na confirmação, o estoque é baixado e só os itens comprados saem do carrinho.
  - Em seguida são publicados `order.updated` e `nft.updated`.
  - `resumePendingOrders()` reagenda a liquidação de pedidos pendentes após um reload.

### Transporte em tempo real e limitações

`mocks/realtime.ts` intercepta o WebSocket com `ws.link` do MSW e usa `@mswjs/socket.io-binding` para falar o protocolo Socket.IO/Engine.IO com o `socket.io-client` real.

- O cliente usa somente `transports: ['websocket']`, porque a binding não simula long-polling.
- O MSW remove o prefixo `/socket.io/` antes de casar a URL, por isso o link cobre a origem inteira. Conexões que não são do Socket.IO (como o HMR do Vite) são repassadas ao servidor real.
- O `socket.io-client` é importado dinamicamente depois que o MSW inicia: o `engine.io-client` captura `globalThis.WebSocket` ao carregar e escaparia da interceptação.
- O "servidor" vive na própria aba. Duas abas têm servidores independentes que compartilham o mesmo `localStorage`, então um evento de uma aba não chega à outra.
- A binding anuncia `pingInterval` de 25 s. O mock envia pings a cada 20 s para manter a conexão.
- Navegadores ou modos que bloqueiam service workers (alguns navegadores embutidos e a navegação privada do Firefox) não conseguem usar a API simulada. A aplicação mostra estados de erro e registra o motivo no console.

## Acessibilidade

- Link "Pular para o conteúdo" e foco visível em todos os controles.
- Diálogos e gavetas (Radix) prendem o foco e devolvem-no ao elemento que os abriu: login, revisão do pedido, zoom e filtros.
- Os campos têm `label`, `aria-invalid` e `aria-describedby` apontando para a mensagem de erro.
- Mutations e eventos em tempo real são anunciados com `role=status` ou `role=alert`.
- Skeletons usam `aria-busy` e respeitam `prefers-reduced-motion`. As dimensões reservadas evitam deslocamento de layout.

Ajustes em relação ao layout:

- Provedores de carteira e cartões de carteira viraram botões com `aria-pressed`.
- O catálogo ganhou um título `h2` oculto ("Catálogo").
- O preço anterior tem texto alternativo.

Limitação conhecida: os indicadores do carrossel de destaques (7–8 px, como no Figma) ficam abaixo de 24 px de alvo de toque. O conteúdo também é acessível pelos demais controles e pelo teclado.

## Performance e Lighthouse

A configuração está em `lighthouse/config.mjs` e o executor em `lighthouse/run.mjs` (Lighthouse 13 + Chrome estável).

- **Condições**: build de produção servido por `vite preview`, com mocks ativos no cenário padrão (latência de 300 ms) e Clerk habilitado, como no deploy.
- **Medições**: Início (`/`) e Detalhe (`/mercado/nft-001`), perfis mobile (padrão do Lighthouse: Moto G Power, Slow 4G simulado, CPU 4×) e desktop, três medições cada. É reportada a mediana.

Os resultados, as versões e o ambiente estão em [lighthouse/results.md](lighthouse/results.md). Os relatórios HTML e JSON de cada medição estão em `lighthouse/reports/`.

### Otimizações aplicadas

- Rotas com code splitting automático.
- Primeira linha do catálogo sem `loading="lazy"`, porque a imagem do primeiro card é o LCP no mobile.
- Skeleton do detalhe com a mesma estrutura da página carregada (o CLS no desktop caiu de 0,18 para 0,00).
- Fonte self-hosted.
- `robots.txt` e favicon.
