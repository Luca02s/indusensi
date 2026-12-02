/* Layout compartilhado + conjunto único de ícones (SVG de traço 1,5px, sem emoji).
   Usa data-raiz, data-area e data-pag do <body>. Área do gestor: sidebar estreita + topbar,
   e redireciona para entrar.html se não houver perfil. Elementos com data-ic="nome" recebem o ícone. */
(function () {
  const P = {
    marca: '<path d="M3 17l5-5 4 3 5-8 4 3"/><circle cx="21" cy="10" r="1.5"/>',
    visao: '<rect x="3" y="3" width="7" height="8"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="15" width="7" height="6"/>',
    equip: '<rect x="6" y="6" width="12" height="12"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    alertas: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    historico: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    relatorios: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    limites: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
    busca: '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>', check: '<path d="M5 12l5 5 9-10"/>',
    cima: '<path d="M6 14l6-6 6 6"/>', esq: '<path d="M15 6l-6 6 6 6"/>', dir: '<path d="M9 6l6 6-6 6"/>',
    proposta: '<rect x="5" y="4" width="14" height="17"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
    contraste: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 7h4M12 12h5M12 17h4"/>',
    sair: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    alerta: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
    offline: '<path d="M4 9a12 12 0 0 1 16 0M7 13a7 7 0 0 1 10 0M12 17v.5M3 3l18 18"/>',
    atualizar: '<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',
    baixar: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', mais: '<path d="M12 5v14M5 12h14"/>',
    vibracao: '<path d="M2 12h3l2-6 3 12 3-15 3 12 2-3h4"/>', temperatura: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 17v-6"/>',
    gateway: '<rect x="4" y="13" width="16" height="7"/><path d="M8 16.5h.5M12 13V9M8.500 7a5 5 0 0 1 7 0M6 4.500a9 9 0 0 1 12 0"/>', ferramenta: '<path d="M15 4a5 5 0 0 0-5 7l-7 7 3 3 7-7a5 5 0 0 0 7-6l-3 3-3-1-1-3z"/>',
    instalar: '<path d="M12 3v10M8 9l4 4 4-4M4 15v5h16v-5"/>', treino: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>',
    integra: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><path d="M10 6.500h7.500V14M14 17.500H6.500V10"/>', consultoria: '<path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5"/>',
    ordem: '<path d="M8 5v14M5 16l3 3 3-3M16 19V5M13 8l3-3 3 3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',
    vazio: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>'
  };
  window.IC = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[n] || ''}</svg>`;
  window.hidrata = (raiz = document) => raiz.querySelectorAll('[data-ic]:not([data-ok])').forEach(e => { e.insertAdjacentHTML('afterbegin', IC(e.dataset.ic, +e.dataset.s || 20)); e.dataset.ok = 1; });

  const b = document.body, r = b.dataset.raiz || '', ehApp = b.dataset.area === 'app', p = b.dataset.pag;
  const skip = '<a class="skip" href="#conteudo">Pular para o conteúdo</a>';
  const links = (l, pre) => l.map(([i, t]) => `<li><a href="${pre}${i}.html"${i === p ? ' class="ativo" aria-current="page"' : ''}>${t}</a></li>`).join('');

  if (ehApp) {
    let perfil = null;
    try { perfil = localStorage.getItem('is-perfil'); } catch (e) {}
    if (!perfil) { location.replace(r + 'entrar.html'); return; }
    const nome = { gestor: 'Marina Albuquerque', tecnico: 'Carlos Souza' }[perfil] || perfil;
    const tec = perfil === 'tecnico';
    const app = tec ? [['visao-geral', 'Meu painel', 'visao'], ['alertas', 'Fila de alertas', 'alertas'], ['equipamentos', 'Equipamentos', 'equip'], ['historico', 'Meus atendimentos', 'historico'], ['limites', 'Limites (leitura)', 'limites']]
      : [['visao-geral', 'Visão geral', 'visao'], ['equipamentos', 'Equipamentos', 'equip'], ['alertas', 'Alertas', 'alertas'], ['historico', 'Ocorrências e histórico', 'historico'], ['relatorios', 'Relatórios', 'relatorios'], ['limites', 'Limites', 'limites']];
    if (!app.some(x => x[0] === p)) { location.replace('visao-geral.html'); return; }   // técnico em página do gestor
    const item = ([i, t, ic]) => `<li><a href="${i}.html" data-rotulo="${t}"${i === p ? ' class="ativo" aria-current="page"' : ''}>${IC(ic)}<span class="rot-l">${t}</span></a></li>`;
    b.insertAdjacentHTML('afterbegin', skip +
      `<aside id="side" class="side" aria-label="Menu lateral"><a class="logo" href="${r}index.html" aria-label="InduSense, página inicial">${IC('marca', 24)}<span class="rot-l">InduSense</span></a><nav aria-label="Principal"><ul>${app.map(item).join('')}</ul></nav></aside>
       <header class="top">
         <button id="mb" aria-expanded="false" aria-controls="side">${IC('menu')} Menu</button>
         <form id="busca" role="search"><label class="sr" for="q">Buscar equipamento</label><input id="q" type="search" placeholder="Buscar equipamento ou local"></form>
         <span class="selo-i" role="note">Dados de demonstração · sem sensores conectados</span>
         <a class="notif" href="alertas.html" aria-label="Alertas abertos: 0">${IC('alertas')}<span id="notif">0</span></a>
         <span class="usuario">${nome} <span class="tag">${perfil === 'gestor' ? 'Gestor' : 'Técnico'}</span></span>
         <button id="btn-ac" class="btn sec" aria-pressed="false">${IC('contraste')} Alto contraste</button>
         <button id="sair" class="btn sec">${IC('sair')} Sair</button>
       </header>`);
    document.getElementById('mb').onclick = e => {
      const a = document.getElementById('side').classList.toggle('aberta');
      e.currentTarget.setAttribute('aria-expanded', a);
    };
    document.addEventListener('keydown', e => { // Esc fecha o menu lateral no celular
      if (e.key === 'Escape' && document.getElementById('side').classList.contains('aberta')) { document.getElementById('side').classList.remove('aberta'); document.getElementById('mb').setAttribute('aria-expanded', 'false'); document.getElementById('mb').focus(); }
    });
    document.getElementById('busca').onsubmit = e => {
      e.preventDefault();
      location.href = 'equipamentos.html?q=' + encodeURIComponent(document.getElementById('q').value);
    };
    document.getElementById('sair').onclick = () => {
      try { localStorage.removeItem('is-perfil'); } catch (e) {}
      location.href = r + 'entrar.html';
    };
    hidrata();
    return;
  }

  const pub = [['index', 'Início'], ['produto', 'Produto'], ['planos', 'Planos'], ['contato', 'Contato']];
  b.insertAdjacentHTML('afterbegin', skip +
    `<header class="topo"><div class="wrap barra">
       <a class="logo" href="${r}index.html" aria-label="InduSense, página inicial">${IC('marca', 24)}InduSense</a>
       <button id="btn-ac" class="btn sec ic-btn" aria-pressed="false" title="Alto contraste">${IC('contraste')}<span class="sr">Alto contraste</span></button>
       <button id="mb" aria-expanded="false" aria-controls="nav">${IC('menu')} Menu</button>
       <nav id="nav" aria-label="Principal"><ul>${links(pub, r)}<li><a class="cart" id="cart" href="${r}planos.html#painel">${IC('proposta')} Proposta <span class="tag" id="cont">0</span></a></li><li><a class="btn sec${p === 'entrar' ? ' ativo' : ''}" href="${r}entrar.html"${p === 'entrar' ? ' aria-current="page"' : ''}>Acessar plataforma</a></li></ul></nav>
     </div></header>`);
  document.getElementById('mb').onclick = e => {
    const aberto = document.getElementById('nav').classList.toggle('aberto');
    e.currentTarget.setAttribute('aria-expanded', aberto);
  };
  b.insertAdjacentHTML('beforeend',
    `<footer class="rod"><div class="wrap"><div><p>© 2026 InduSense. Todos os direitos reservados.</p><p>Plataforma SaaS de monitoramento e manutenção preditiva para equipamentos industriais.</p></div><nav aria-label="Rodapé"><ul>${links(pub, r)}</ul></nav></div></footer>`);
  hidrata();
})();
