# The Dive

Blog e guia de mergulho recreativo no Brasil, feito em **Angular 20**: posts em Markdown, um mapa com 9 pontos de mergulho, as condições de cada ponto mês a mês e uma lista de favoritos.

**No ar:** https://divers-angular.vercel.app

| | |
|---|---|
| **Blog** | 7 posts em Markdown, com filtro por categoria e busca sem acento sincronizados com a URL (`/blog?categoria=equipamentos&q=nitrox`), índice do post e leitura relacionada. |
| **Guia de pontos** | Mapa (Leaflet + OpenStreetMap) e lista acessível com filtros por nível, mês de boa época e favoritos (`/pontos?nivel=iniciante&mes=7`). |
| **Ficha do ponto** | Profundidade, visibilidade, temperatura da água mês a mês (gráfico acessível) e o que saber antes de ir. |
| **Favoritos** | Salvos no `localStorage`, com contador no menu e sincronia entre abas. |
| **SEO** | Todas as 20 páginas pré-renderizadas em HTML estático, com título, descrição, Open Graph, canonical, JSON-LD (`BlogPosting`, `TouristAttraction`) e `sitemap.xml`. |

## Visual: "Profundidade"

A página escurece conforme você desce, como a água: um degradê que vai do azul-turquesa da superfície ao quase preto do rodapé, com um **profundímetro** fixo na lateral que transforma a rolagem em metros (0 a 30 m, o limite do mergulho recreativo). Na home, cada seção é uma faixa de profundidade (superfície, zona clara, azul profundo).

- Tipografia: Fraunces (serifa leve, para títulos) e Karla (texto), servidas pelo próprio site.
- Cor de destaque: um verde de bioluminescência, usado só em links, chapéus e dados importantes.
- Os cards de post são só texto: o site tem poucas fotos próprias, e elas aparecem em arco ("janela de batiscafo") na capa e no post.

A direção foi escolhida entre três prévias estáticas e inspirada no [The Deep Sea](https://neal.fun/deep-sea/), de Neal Agarwal.

## Stack

- Angular 20: standalone components, **zoneless**, signals (`signal`, `computed`, `linkedSignal`, `input`, `model`, `effect`), controle de fluxo novo (`@if`, `@for`, `@let`) e `OnPush` em tudo.
- Angular SSR com `outputMode: "static"`: prerender no build, sem servidor em produção.
- Formulários reativos **tipados** nos filtros e na newsletter.
- Jest 30 + `jest-preset-angular` em ambiente zoneless (48 testes); páginas testadas com `RouterTestingHarness`, inclusive a sincronia com a URL.
- Leaflet carregado sob demanda, Remix Icon como SVG inline e fontes servidas pelo próprio site (Fontsource).
- Vercel para o deploy.

## Decisões que valem explicar

**Conteúdo vira código no build.** `scripts/build-content.mjs` lê `content/posts/*.md` e `content/dive-sites.json`, valida tudo (categoria, capa, 12 temperaturas por ponto…) e gera módulos TypeScript em `src/app/content/generated/`. A listagem só carrega os metadados; cada post vira um chunk de ~1 KB, baixado ao abrir. Não há CMS nem chamada HTTP, então o prerender não depende de rede e um erro de conteúdo quebra o build, não a página.

**Hidratação sem divergência.** O HTML pré-renderizado não conhece a query string nem o `localStorage`. Por isso os filtros (`bindFormToQueryParams`) e os favoritos (`FavoritesService`) só leem a URL e o storage em `afterNextRender`: a primeira renderização no navegador é igual ao HTML estático e a hidratação não pula nenhum componente.

**Animação de entrada sem esconder conteúdo.** A diretiva `appReveal` só marca o elemento (`data-reveal`); quem esconde é o CSS, e só quando há JavaScript (`.js` no `<html>`). Sem JS o texto aparece normalmente, e com `prefers-reduced-motion` não há animação. O título da capa, que é o LCP, anima só com CSS, sem esperar o bundle.

**Mapa como complemento.** O Leaflet acessa `window` ao ser importado, então ele entra por `import()` dentro de `afterNextRender` e fica fora do bundle inicial (~100 KB transferidos). A lista ao lado tem todas as informações do mapa, para teclado e leitor de tela.

**HTML dos posts.** O Markdown é do próprio repositório e é convertido no build, então o post usa `bypassSecurityTrustHtml` para manter os `id` dos títulos (o sanitizador do Angular os remove), que o índice do post usa.

## Rodando localmente

Requer Node 20.19+, 22.12+ ou 24 (testado no 24).

```bash
npm install
npm start          # http://localhost:4200
npm test           # Jest
npm run build      # gera o conteúdo, faz o build e o prerender
npm run serve:static   # serve dist/ como a Vercel: http://localhost:4300
```

`npm start`, `npm test` e `npm run build` rodam antes `npm run content`, que regenera `src/app/content/generated/` (fora do git).

## Escrevendo um post

Crie `content/posts/meu-post.md`. O nome do arquivo vira a URL (`/blog/meu-post`):

```markdown
---
title: "Título do post"
description: "Uma frase para a listagem e para o Google."
date: 2026-12-01
category: equipamentos   # iniciantes | equipamentos | pontos | seguranca
cover: about2            # about1 | about2 | about3 | hero
---

Texto em Markdown. Títulos `##` e `###` entram no índice do post.
```

Pontos de mergulho ficam em `content/dive-sites.json`. O build valida os campos e aponta o erro com o nome do arquivo.

## Estrutura

```
content/                 posts (Markdown) e pontos de mergulho (JSON)
scripts/                 geração de conteúdo, 404 da Vercel e servidor estático local
src/app/
  content/               modelos, filtros (funções puras) e o que o script gera
  core/                  favoritos, SEO e sincronia formulário ↔ URL
  layout/                menu, rodapé, newsletter e profundímetro
  pages/                 home, blog, post, pontos, ficha do ponto e 404
  shared/                ícones, cards, gráfico de temperatura, diretiva de animação
  sites/                 mapa (Leaflet)
```

## Deploy

A Vercel roda `npm run build` e publica `dist/divers-angular/browser` (ver `vercel.json`). Endereços que não existem recebem o `404.html` pré-renderizado, com status 404 de verdade. Arquivos com hash no nome são servidos com cache de um ano.

## Créditos

Mapa © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright). Ícones do [Remix Icon](https://remixicon.com) (Apache 2.0).

As informações dos pontos de mergulho são médias de referência para planejamento e não substituem o briefing da operadora local nem um curso com instrutor certificado.
