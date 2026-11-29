# Resultados Lighthouse

Mediana de 3 medições por página e perfil. Relatórios completos em `lighthouse/reports`.

| Página | Perfil | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| inicio | mobile | 80 | 96 | 100 | 100 | 3752 ms | 0.001 | 263 ms |
| inicio | desktop | 99 | 97 | 100 | 100 | 914 ms | 0.003 | 0 ms |
| detalhe | mobile | 88 | 96 | 100 | 100 | 3638 ms | 0.000 | 179 ms |
| detalhe | desktop | 99 | 100 | 100 | 100 | 861 ms | 0.001 | 0 ms |

## Ambiente

- date: 2026-11-29T16:57:02.620Z
- node: v24.18.0
- os: Windows_NT 10.0.26200 x64
- cpu: AMD Ryzen 5 5600G with Radeon Graphics         
- memoryGb: 15
- runs: 3
- server: vite preview (build de produção) em http://localhost:4280
- mocks: MSW ativo (VITE_API_MOCKING=enabled), cenário padrao, banco inicial
- lighthouse: 13.6.0
- chrome: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36
- benchmarkIndex: 2779
