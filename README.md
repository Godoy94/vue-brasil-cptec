# Brasil CPTEC

Painel meteorológico com dados oficiais do **CPTEC/INPE**, construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **BrasilAPI CPTEC** (pública, com CORS liberado e sem chave de API).

![Captura de tela do Brasil CPTEC](docs/screenshot.png)

## Funcionalidades

- **Condições das 27 capitais brasileiras** em cartões com ícone da condição, descrição, máxima e mínima (ou temperatura atual, quando disponível).
- **Resumo das capitais**: média das máximas, capital mais quente, mais fria e quantas capitais têm previsão de chuva.
- **Filtro por região** (Norte, Nordeste, Centro-Oeste, Sudeste, Sul) e **ordenação** por nome ou UF.
- **Previsão de 4 dias** da cidade selecionada, com condição, máxima, mínima e índice UV quando informado.
- **Busca de cidades** por nome (qualquer município atendido pelo CPTEC), com validação, lista de resultados e estados de carregamento, erro e vazio.
- **Cidades favoritas** salvas no `localStorage`, com abertura rápida da previsão e remoção.
- **Resiliência**: quando o endpoint `/clima/capital` está indisponível, o painel monta as capitais a partir da previsão de cada uma e avisa a origem dos dados.
- **Estados de carregamento, erro com nova tentativa e estado vazio**.
- Layout responsivo e interface em português (pt-BR).

## API utilizada

- `GET https://brasilapi.com.br/api/cptec/v1/clima/capital`
- `GET https://brasilapi.com.br/api/cptec/v1/cidade/{nome}`
- `GET https://brasilapi.com.br/api/cptec/v1/clima/previsao/{id}`
- `GET https://brasilapi.com.br/api/cptec/v1/clima/previsao/{id}/4` (previsão de 4 dias)

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (BuscaCidade, CapitalCard, FavoritasPanel, PrevisaoPanel, StatePanel)
├── composables/ (useLocalStorage)
├── services/ (cptecApi)
├── types/ (clima)
├── utils/ (clima: capitais, ícones, datas, favoritas, filtros)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
