# Arthur Enzol — Digital Experimental Portfolio

Portfólio pessoal de Arthur Enzol. Uma experiência dark premium, futurista e
editorial construída **100% à mão**: HTML, CSS e JavaScript puros, **zero
dependências e zero build step** — o site em si é a demonstração de habilidade.

## Como executar

Basta abrir `index.html` no navegador (duplo clique funciona — os scripts são
clássicos justamente para permitir isso, sem servidor).

Opcional, para servir localmente:

```bash
npx serve .
# ou
python3 -m http.server 8000
```

## Estrutura

```
index.html            → markup único, semântico e acessível
css/
  tokens.css          → design tokens (paleta, tipo, espaçamento, movimento)
  base.css            → reset, tipografia, camadas do ambiente, reduced motion
  components.css      → loader, cursor, nav, menu, botões, chips, overlay
  sections.css        → hero, sobre, projetos, stack, contato, rodapé
js/
  data.js             → conteúdo dos projetos (editar aqui)
  background.js       → campo de partículas (linhas, magnetismo, ondas, parallax)
  poly3d.js           → objeto 3D do hero (icosaedro projetado à mão, sem WebGL)
  scroll.js           → reveals, seção ativa, acento dinâmico, progresso, parallax
  cursor.js           → cursor personalizado (só em ponteiros finos)
  ui.js               → menu, overlay de projetos, copiar e-mail, relógio, magnéticos
  main.js             → boot, loading screen, easter egg no console
```

## Recursos

- **Background vivo:** partículas conectadas, campo magnético que reage ao
  cursor, ondas senoidais, orbes de gradiente em CSS e parallax por
  profundidade — pausa automática quando a aba fica oculta.
- **Objeto 3D do hero:** icosaedro com núcleo interno, projeção em perspectiva
  escrita à mão, rotação com inércia guiada pelo cursor e cor que muda por seção.
- **Acento dinâmico:** cada seção troca o acento da interface
  (ciano → violeta → azul) via `data-accent` no `<html>`.
- **Microinterações:** botões magnéticos, tilt 3D nos painéis de stack,
  cursor com rótulos contextuais, marquee editorial, relógio local no rodapé.
- **Acessibilidade:** HTML semântico, skip link, foco visível, foco preso no
  overlay (Esc fecha), `aria-live` no feedback de cópia, suporte completo a
  `prefers-reduced-motion` (experiência estática e instantânea), canvas sem
  impacto em leitores de tela.
- **Desempenho:** animações apenas com `transform`/`opacity`, DPR limitado,
  contagem de partículas proporcional à área da tela, reveals via
  `IntersectionObserver`.

## Pendências (preencher antes de publicar)

1. **E-mail real** — substituir `contato@arthurenzol.dev` em `index.html`
   (seção contato, marcado com `TODO`).
2. **GitHub e LinkedIn** — adicionar as URLs nos links marcados com
   `data-pending` em `index.html`.
3. **Links de projetos** — quando houver demo/repositório, adicionar `links:
   { demo: '...', repo: '...' }` em `js/data.js`; o overlay passa a exibi-los
   automaticamente.
4. **Descrições dos projetos** — foram escritas como hipótese a partir dos
   nomes; revisar em `js/data.js`.
5. **Meta OG image** — gerar uma imagem de compartilhamento (1200×630) e
   adicionar `<meta property="og:image">`.

## Personalização rápida

- Paleta, espaçamentos e movimento: `css/tokens.css`.
- Cores por seção: atributos `data-accent` nas `<section>` + mapa `PALETTES`
  em `js/poly3d.js`.
- Densidade do background: constantes no topo de `js/background.js`.
