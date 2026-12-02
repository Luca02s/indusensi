/* Telas do produto desenhadas em código (SVG), sem imagens externas.
   Usadas no carrossel (index.html) e na galeria (produto.html). Os valores são dados de exemplo e batem com js/dados.js.
   As cores vêm de classes (.g-*) definidas em css/base.css, então o alto contraste também vale aqui. */
const TELAS = (() => {
  const T = (x, y, s, c = 'g-t', a) => `<text class="${c}" x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ''}>${s}</text>`;
  const R = (x, y, w, h, c = 'g-borda') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const L = (d, c = 'g-grade') => `<path class="${c}" d="${d}"/>`;
  const DOT = (x, y, c) => `<circle class="g-${c}" cx="${x}" cy="${y}" r="4"/>`;
  // gráfico de linha: v em 0..1; a e c = posições dos limites de atenção e crítico; faixa sombreada entre eles
  const G = (x, y, w, h, v, a, c, nome) => {
    const py = n => (y + h - 8 - n * (h - 16)).toFixed(1), px = i => (x + 8 + i * (w - 16) / (v.length - 1)).toFixed(1);
    const pts = v.map((n, i) => `${px(i)},${py(n)}`).join(' ');
    const k = v.findIndex((n, i) => i && n > a && v[i - 1] <= a);
    return R(x, y, w, h, 'g-borda') +
      `<rect class="g-faixa-cr" x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${(py(c) - y - 1).toFixed(1)}"/><rect class="g-faixa-at" x="${x + 1}" y="${py(c)}" width="${w - 2}" height="${(py(a) - py(c)).toFixed(1)}"/>` +
      L(`M${x + 8} ${py(a)}H${x + w - 8}`, 'g-lim-at') + L(`M${x + 8} ${py(c)}H${x + w - 8}`, 'g-lim-cr') +
      `<polyline class="g-linha" points="${pts}"/>` + (k > 0 ? `<circle class="g-marca" cx="${px(k)}" cy="${py(v[k])}" r="4"/>` : '') + T(x + 10, y + 16, nome);
  };
  const MENU = [['Visão geral', 'M3 3h7v8H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 15h7v6H3z'], ['Equipamentos', 'M6 6h12v12H6zM9 2v4M15 2v4M9 18v4M15 18v4'], ['Alertas', 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4'], ['Histórico', 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2'], ['Relatórios', 'M6 3h9l4 4v14H6zM9 13h7M9 17h7'], ['Limites', 'M4 7h10M18 7h2M4 17h2M10 17h10']];
  // moldura comum: sidebar estreita com ícones e barra fina no item ativo, aviso de dados de exemplo e o corpo da tela
  const quadro = (alt, ativo, corpo) => `<svg class="g" viewBox="0 0 600 340" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg"><rect class="g-fundo" width="600" height="340"/>` +
    `<rect class="g-sel" width="40" height="340"/>${L('M40.5 0V340', 'g-eixo')}` +
    MENU.map(([m, d], i) => `<g transform="translate(10 ${20 + i * 36}) scale(.8)">${i === ativo ? '<path class="g-ac" d="M-12.5 -4h2v28h-2z"/>' : ''}<path d="${d}" class="g-ico${i === ativo ? ' on' : ''}"/></g>`).join('') +
    `${L('M40 32.5H600', 'g-eixo')}${T(54, 21, 'Dados de exemplo', 'g-t')}${corpo}</svg>`;
  const subida = [.34, .34, .35, .34, .35, .34, .35, .36, .38, .46, .58, .7, .78];
  const sub2 = [.52, .52, .53, .52, .53, .52, .53, .54, .56, .6, .68, .76, .8];
  const kpi = (x, y, ts) => R(x, y, 440, 48) + ts.map(([n, r, c], i) => `${i ? L(`M${x + i * 110 + .5} ${y}V${y + 48}`) : ''}${DOT(x + i * 110 + 14, y + 16, c)}${T(x + i * 110 + 24, y + 20, r)}<text class="g-n" x="${x + i * 110 + 10}" y="${y + 42}">${n}</text>`).join('');

  const visao = quadro('Tela Visão geral com faixa de quatro indicadores, gráfico de vibração com faixa de atenção e tabela de equipamentos', 0,
    kpi(52, 44, [['4', 'Normais', 'ok'], ['1', 'Atenção', 'at'], ['0', 'Críticos', 'cr'], ['1', 'Offline', 'of']]) + R(504, 44, 88, 48) + T(512, 64, 'Alertas') + `<text class="g-n" x="512" y="86">2</text>` +
    G(52, 100, 330, 120, subida, .52, .8, 'Vibração · MB-02 · mm/s') + R(390, 100, 202, 120) + T(400, 118, 'Alertas recentes') + T(400, 140, 'AL-1004 · MB-02', 'g-b') + T(400, 156, 'Vibração 4,8 mm/s · há 1 h', 'g-t') + L('M390 168.5H592') + T(400, 188, 'AL-1003 · MB-02', 'g-b') + T(400, 204, 'Temperatura 74 °C · há 1 h', 'g-t') +
    R(52, 228, 540, 102) + T(64, 244, 'Equipamento · status') + T(470, 244, 'Vibração') + ['MB-01 · Normal', 'MB-02 · Atenção', 'MB-03 · Normal'].map((t, i) => L(`M52 ${250 + i * 26}.5H592`) + DOT(66, 262 + i * 26, i === 1 ? 'at' : 'ok') + T(76, 266 + i * 26, t, 'g-i') + T(470, 266 + i * 26, ['2,8 mm/s', '4,8 mm/s', '1,9 mm/s'][i], 'g-i')).join(''));

  const eqs = [['MB-01', 'Normal', 'ok', 'Alta', '58 °C', '2,8'], ['MB-02', 'Atenção', 'at', 'Alta', '74 °C', '4,8'], ['MB-03', 'Normal', 'ok', 'Média', '45 °C', '1,9'], ['IF-01', 'Normal', 'ok', 'Média', '52 °C', '1,2'], ['IF-02', 'Offline', 'of', 'Alta', '—', '—'], ['PA-01', 'Normal', 'ok', 'Baixa', '41 °C', '0,5']];
  const equip = quadro('Tela Equipamentos com filtros e tabela densa de seis equipamentos com status, criticidade, temperatura e vibração', 1,
    R(52, 44, 540, 32) + T(62, 64, 'Status ▾   Local ▾   Criticidade ▾   Busca') + R(52, 84, 540, 244) + L('M52 108.5H592', 'g-eixo') +
    [['Equipamento', 64], ['Status', 190], ['Crit.', 300], ['Temp.', 380], ['Vib. mm/s', 450], ['24 h', 530]].map(([t, x]) => T(x, 100, t)).join('') +
    eqs.map(([id, s, c, cr, t, v], i) => { const y = 108 + i * 36; return L(`M52 ${y + 36}.5H592`) + T(64, y + 22, id, 'g-b') + DOT(194, y + 18, c) + T(204, y + 22, s, 'g-i') + T(300, y + 22, cr) + T(380, y + 22, t, 'g-i') + T(450, y + 22, v, 'g-i') + (c === 'of' ? '' : `<path class="g-linha" d="M530 ${y + 24}l12 -2 12 -1 12 -1 8 -8"/>`); }).join(''));

  const detalhe = quadro('Tela de detalhe do equipamento MB-02 com gráficos de temperatura e vibração, sensores e linha do tempo', 1,
    DOT(62, 52, 'at') + T(74, 56, 'MB-02 · Motobomba 02 · Atenção', 'g-b') +
    G(52, 68, 265, 130, sub2, .6, .85, 'Temperatura · °C') + G(327, 68, 265, 130, subida, .52, .8, 'Vibração · mm/s') +
    R(52, 208, 265, 120) + T(62, 228, 'Sensores', 'g-b') + DOT(68, 248, 'ok') + T(80, 252, 'ST-MB-02 · online', 'g-i') + DOT(68, 272, 'ok') + T(80, 276, 'SV-MB-02 · online', 'g-i') + T(62, 304, 'Limites 70 / 85 °C · 4,5 / 7,1 mm/s') +
    R(327, 208, 265, 120) + T(337, 228, 'Linha do tempo', 'g-b') + T(337, 250, 'há 1 h · AL-1004 vibração acima do limite', 'g-t') + T(337, 270, 'há 1 h · AL-1003 temperatura acima do limite', 'g-t'));

  const lin = [['AL-1004 · MB-02', 'Vibração 4,8 mm/s · limite 4,5', 'at', 'Aberto'], ['AL-1003 · MB-02', 'Temperatura 74 °C · limite 70', 'at', 'Aberto'], ['AL-1002 · IF-02', 'Equipamento sem sinal', 'at', 'Reconhecido'], ['AL-1001 · MB-01', 'Temperatura 71 °C · limite 70', 'at', 'Encerrado']];
  const alertas = quadro('Central de alertas em lista e painel lateral: à esquerda quatro alertas, à direita o detalhe do alerta AL-1004 selecionado', 2,
    R(52, 44, 230, 284) + lin.map(([a, b, c, e], i) => (i === 0 ? `<rect class="g-ac-f" x="53" y="45" width="228" height="64"/>` : '') + L(`M52 ${109 + i * 64}.5H282`) + DOT(66, 66 + i * 64, c) + T(78, 70 + i * 64, a, 'g-b') + T(66, 88 + i * 64, b) + T(66, 102 + i * 64, e)).join('') +
    R(290, 44, 302, 284) + T(304, 70, 'AL-1004 · MB-02', 'g-h') + DOT(306, 90, 'at') + T(318, 94, 'Atenção · Aberto', 'g-i') + T(304, 120, 'Vibração de 4,8 mm/s acima do limite de') + T(304, 136, 'atenção de 4,5 mm/s.') +
    `<rect class="g-btn" x="304" y="156" width="92" height="32" rx="3"/>${T(350, 176, 'Reconhecer', 'g-btn-t', 'middle')}${R(404, 156, 90, 32)}${T(449, 176, 'Observação', 'g-b', 'middle')}${R(502, 156, 78, 32)}${T(541, 176, 'Resolver', 'g-b', 'middle')}` +
    L('M290 208.5H592') + T(304, 232, 'Teclas: J / K navegam, R reconhece') + T(304, 256, 'Linha do tempo', 'g-b') + T(304, 276, 'há 1 h · alerta gerado pelo sistema'));

  const tratativa = quadro('Tratativa do alerta AL-1004 com a confirmação antes de marcar como resolvido, ação que não pode ser desfeita', 2,
    R(52, 44, 540, 120) + T(66, 70, 'AL-1004 · MB-02', 'g-h') + T(66, 94, 'Vibração de 4,8 mm/s acima do limite de atenção de 4,5 mm/s') + DOT(70, 120, 'at') + T(82, 124, 'Situação: Aberto', 'g-i') +
    `<rect class="g-btn" x="66" y="134" width="92" height="22" rx="3"/>${T(112, 149, 'Reconhecer', 'g-btn-t', 'middle')}` +
    R(130, 176, 340, 140) + T(146, 202, 'Marcar AL-1004 como resolvido?', 'g-h') + T(146, 226, 'O alerta sai da lista de abertos e fica no') + T(146, 242, 'histórico. Esta ação não pode ser desfeita.') +
    R(300, 270, 80, 32) + T(340, 290, 'Cancelar', 'g-b', 'middle') + `<rect class="g-cr" x="388" y="270" width="72" height="32" rx="3"/>${T(424, 290, 'Resolver', 'g-btn-t', 'middle')}`);

  const lm = [['MB-01', '70 / 85', '4,5 / 7,1'], ['MB-02', '70 / 85', '4,5 / 7,1'], ['MB-03', '70 / 85', '4,5 / 7,1'], ['IF-01', '70 / 85', '4,5 / 7,1'], ['PA-01', '70 / 85', '4,5 / 7,1']];
  const limites = quadro('Tela de limites de atenção e crítico por equipamento, editável só pelo Gestor', 5,
    T(54, 58, 'Limites por equipamento', 'g-h') + R(52, 72, 540, 220) + L('M52 96.5H592', 'g-eixo') + T(64, 88, 'Equipamento') + T(200, 88, 'Temp. atenção / crítico (°C)') + T(430, 88, 'Vib. (mm/s)') +
    lm.map(([e, t, v], i) => L(`M52 ${136 + i * 40}.5H592`) + T(64, 122 + i * 40, e, 'g-b') + T(200, 122 + i * 40, t, 'g-i') + T(430, 122 + i * 40, v, 'g-i')).join('') + T(54, 316, 'Só o perfil Gestor edita. O Técnico vê os valores em modo leitura.'));

  const relat = quadro('Prévia de relatório do MB-02 com mínimo, média e máximo, gráfico de vibração e tabela de leituras', 4,
    T(54, 58, 'Relatório · MB-02 · últimas 24 h', 'g-h') +
    R(52, 72, 220, 100) + ['Mín', 'Média', 'Máx'].map((c, i) => T(150 + i * 40, 92, c)).join('') + L('M52 100.5H272') + T(62, 120, 'Temp. °C', 'g-i') + ['62', '63', '74'].map((n, i) => T(150 + i * 40, 120, n, 'g-i')).join('') + T(62, 148, 'Vib. mm/s', 'g-i') + ['3,9', '4,1', '4,8'].map((n, i) => T(150 + i * 40, 148, n, 'g-i')).join('') + T(62, 166, 'Alertas no período: 2') +
    G(282, 72, 310, 100, subida, .52, .8, 'Vibração · mm/s') + R(52, 184, 540, 100) + T(62, 204, 'Leituras', 'g-b') + T(62, 226, 'há 2 h · 70,7 °C · 4,5 mm/s', 'g-i') + T(62, 246, 'há 1 h · 71,6 °C · 4,6 mm/s', 'g-i') + T(62, 266, 'agora · 74 °C · 4,8 mm/s', 'g-i') +
    `<rect class="g-btn" x="484" y="296" width="108" height="30" rx="3"/>${T(538, 315, 'Exportar PDF', 'g-btn-t', 'middle')}`);

  const hist = [['há 1 h', 'Sistema', 'Alerta AL-1004 gerado'], ['há 4 h', 'Carlos Souza', 'Alerta AL-1002 reconhecido'], ['há 26 h', 'Marina Albuquerque', 'Alerta AL-1001 encerrado'], ['há 48 h', 'Marina Albuquerque', 'Limites padrão aplicados']];
  const historico = quadro('Histórico em tabela com horário, autor, equipamento e evento', 3,
    T(54, 58, 'Histórico de eventos', 'g-h') + R(52, 72, 540, 200) + L('M52 96.5H592', 'g-eixo') + T(64, 88, 'Quando') + T(134, 88, 'Autor') + T(284, 88, 'Equip.') + T(344, 88, 'Evento') +
    hist.map(([h, a, t], i) => L(`M52 ${136 + i * 40}.5H592`) + T(64, 122 + i * 40, h, 'g-i') + T(134, 122 + i * 40, a, 'g-i') + T(284, 122 + i * 40, ['MB-02', 'IF-02', 'MB-01', '—'][i], 'g-b') + T(344, 122 + i * 40, t, 'g-i')).join(''));

  return [
    { id: 'visao', cat: 'Monitoramento', titulo: 'Visão geral', desc: 'Faixa de indicadores, gráfico com faixa de atenção e crítico e alertas recentes.', svg: visao },
    { id: 'equip', cat: 'Monitoramento', titulo: 'Equipamentos', desc: 'Tabela densa com status, criticidade, leitura atual e tendência de 24 h.', svg: equip },
    { id: 'detalhe', cat: 'Monitoramento', titulo: 'Detalhe do equipamento', desc: 'Temperatura e vibração, sensores e linha do tempo do MB-02.', svg: detalhe },
    { id: 'alertas', cat: 'Alertas', titulo: 'Central de alertas', desc: 'Lista à esquerda e detalhe à direita, com atalhos J, K e R.', svg: alertas },
    { id: 'tratativa', cat: 'Alertas', titulo: 'Tratativa de alerta', desc: 'Reconhecer, registrar observação e resolver, com confirmação antes do encerramento.', svg: tratativa },
    { id: 'limites', cat: 'Alertas', titulo: 'Limites', desc: 'Faixas de atenção e crítico por equipamento; só o Gestor edita.', svg: limites },
    { id: 'relat', cat: 'Relatórios', titulo: 'Relatórios', desc: 'Mínimo, média e máximo no período, gráfico e exportação em PDF.', svg: relat },
    { id: 'historico', cat: 'Relatórios', titulo: 'Histórico', desc: 'Eventos com horário, autor e equipamento.', svg: historico }
  ];
})();
