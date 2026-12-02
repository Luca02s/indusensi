# InduSense

Site institucional e comercial da **InduSense**, plataforma SaaS de monitoramento de equipamentos industriais e manutenção preditiva. A plataforma acompanha temperatura e vibração, compara cada leitura com limites configuráveis por equipamento e abre alertas com horário e responsável.

## Estrutura

```
/
├── index.html  produto.html  planos.html  contato.html  entrar.html
├── app/            painel: visão geral, equipamentos, alertas, histórico, relatórios e limites
├── css/            base.css (tokens e componentes), publico.css, dashboard.css, alto-contraste.css
├── js/             menu, interação, carrossel, galeria, proposta, formulário e dashboard
├── img/            ícone e texturas técnicas em SVG
└── docs/           guia de publicação no GitHub Pages
```

HTML, CSS e JavaScript puros, sem build. Para rodar, abra `index.html` no navegador ou use `python -m http.server 8000`.

## Identidade visual

Neutros frios com um único destaque (petróleo `#0b6e70`); cores de status (normal, atenção, crítico, offline) usadas só para estado. Archivo (títulos), IBM Plex Sans (texto) e IBM Plex Mono (valores e IDs). Grid de 8px, bordas de 1px e ícones SVG de traço único.

## Responsividade

Mobile-first, com pontos de quebra em **768px** (menu horizontal, sidebar fixa do painel) e **1100px** (colunas lado a lado), comentados nos CSS.

## Acessibilidade

HTML semântico, um `h1` por página, link "Pular para o conteúdo", `aria-current` na página ativa, foco visível, navegação por teclado, alvos de 44px, contraste mínimo de 4,5:1, botão de alto contraste (classe `.alto-contraste`, salva no `localStorage`) e ajuste de tamanho da fonte. Respeita `prefers-reduced-motion`.

## Perfis e permissões (RBAC)

`js/dados.js` define `PODE` (ações por perfil) e `exige()`, chamada antes de toda operação que altera dados. **Gestor**: cadastra e remove equipamentos, edita limites, emite relatórios e acompanha ocorrências (somente leitura). **Técnico**: inicia atendimento, registra observação, diagnóstico e ação, resolve; vê limites só em leitura. Menus e rotas também mudam por perfil (`js/menu.js`).

**Limitação importante:** o projeto não tem servidor para a plataforma. Perfil e dados ficam no `localStorage`, então a checagem roda no navegador e **não é segurança real**: qualquer pessoa pode alterar o perfil no console. Para isso valer de verdade é preciso uma API com login e sessão assinada que repita `PODE` no servidor e grave num banco.

## Painel

O painel usa **dados de exemplo** guardados no `localStorage` do navegador (botão "Restaurar dados de exemplo" na Visão geral).

## Formulário de contato

`contato.html` valida os campos e envia ao serviço definido em `js/contato-config.js`, mostrando sucesso só com confirmação. A configuração (serviço de formulários ou o backend da pasta `backend/`) está em `docs/configurar-formulario.md`. Sem ela, nada é enviado.

## Planos e proposta comercial

`planos.html` traz os planos, o comparativo, o kit de sensores, os serviços e o configurador (`js/planos.js`, estilos em `css/planos.css`). Os preços estão em `js/planos.js` e nos textos de `planos.html`: altere nos dois. Para receber as propostas, preencha `js/canal.js` (endpoint, e-mail ou WhatsApp). Sem isso, o site prepara o resumo para copiar ou baixar e informa que nada foi enviado.

## Publicação

Veja `docs/publicar-github-pages.md`.
