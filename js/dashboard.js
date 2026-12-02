/* Dashboard: desenha cada página da área do gestor. Estado vem de dados.js (localStorage).
   Estados desenhados: carregando (esqueleto), vazio, erro (?estado=erro simula) e sensor offline. */
const q = new URLSearchParams(location.search), pag = document.body.dataset.pag, main = document.getElementById('conteudo');
const P = {}, Z = {}, Fl = {}, gestor = PERFIL === 'gestor';
const HIST_T = a => (a.hist || []).map(x => `<li><span class="mono">${fmt(x.h)}</span> · ${esc(x.por)}: ${esc(x.de)} → ${esc(x.para)}</li>`).join('');
const virg = n => String(n).replace('.', ','), fmt = d => new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = id => document.getElementById(id);
const st = (c, t) => `<span class="st ${c}">${t}</span>`;                       // status: ponto + texto
const tag = s => st(CLS[s] || 'at', s);
const crit = c => `<span class="tag${c === 'Alta' ? ' a' : ''}">${c}</span>`;
const un = u => `<small class="un">${u}</small>`;
const ago = d => { const h = Math.round((Date.now() - new Date(d)) / 36e5); return h < 1 ? 'agora' : `há ${h} h`; };
const nomeEq = id => (S.eq.find(e => e.id === id) || {}).nome || id;
const opts = (l, t) => `<option value="">${t}</option>` + l.map(x => `<option>${x}</option>`).join('');
const optsEq = todos => (todos ? '<option value="">Todos</option>' : '') + S.eq.map(e => `<option value="${e.id}">${e.id} · ${esc(e.nome)}</option>`).join('');
const locais = () => [...new Set(S.eq.map(e => e.local))];
const ORD = { Crítico: 0, Atenção: 1, Offline: 2, Normal: 3 }, CR = { Alta: 0, Média: 1, Baixa: 2 };
const prior = () => [...S.eq].sort((a, b) => ORD[status(a)] - ORD[status(b)] || CR[a.crit] - CR[b.crit]);
const nivel = (x, lim) => x >= lim[1] ? 'Crítico' : x > lim[0] ? 'Atenção' : 'Normal';
// Liga filtros: restaura valor, guarda ao mudar e chama fn
function liga(ids, fn) {
  ids.forEach(i => { const el = $(i); if (Fl[i] !== undefined) el.value = Fl[i]; el.oninput = el.onchange = () => { Fl[i] = el.value; fn(); }; });
  fn();
}
// ---------- Estados: vazio, erro, offline, carregando ----------
const vazio = (t, p, acao = '') => `<div class="estado" role="status">${IC('vazio', 32)}<h3>${t}</h3><p>${p}</p>${acao}</div>`;
const limpar = '<button class="btn sec" data-lf>Limpar filtros</button>';
const erroTela = m => `<div class="estado erro" role="alert">${IC('alerta', 32)}<h2>Não foi possível carregar esta tela</h2><p>${esc(m)}. Os dados salvos não foram alterados.</p><button class="btn" data-retry>${IC('atualizar')} Tentar novamente</button></div>`;
const offTela = e => { const a = S.alertas.find(x => x.eq === e.id && /sem sinal/i.test(x.msg)); return `<div class="estado">${IC('offline', 32)}<h3>Sensores sem sinal</h3><p>ST-${esc(e.id)} e SV-${esc(e.id)} não enviam leituras${a ? ' desde ' + fmt(a.h) : ''}. Confira a alimentação e o cabo do sensor. Os gráficos voltam quando houver leitura.</p></div>`; };
const esqueleto = () => '<p class="sr" role="status">Carregando dados</p><div class="sk sk-t"></div><div class="sk sk-k"></div><div class="sk sk-g"></div><div class="sk sk-l"></div><div class="sk sk-l"></div><div class="sk sk-l"></div>';

// ---------- Gráfico: eixos finos, grade sutil, faixa entre atenção e crítico, marcador do cruzamento e tooltip ----------
const GL = 48, GR = 628, GT = 12, GB = 188;
const nice = x => { const p = 10 ** Math.floor(Math.log10(x)), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
function geo(v, lim, u) {
  const lo = u === '°C' ? Math.min(20, Math.floor(Math.min(...v) / 10) * 10) : 0, passo = nice((Math.max(...v, lim[1]) * 1.1 - lo) / 4), hi = lo + passo * 4, n = v.length;
  return { lo, hi, passo, X: i => GL + i * (GR - GL) / (n - 1), Y: x => GB - (x - lo) / (hi - lo) * (GB - GT) };
}
function grafico(v, lim, u, tit) {
  const n = v.length, { lo, hi, passo, X, Y } = geo(v, lim, u), k = v.findIndex((x, i) => i && x > lim[0] && v[i - 1] <= lim[0]);
  const f = x => virg(+x.toFixed(1));
  let s = `<div class="gw" tabindex="0" role="group" aria-label="${esc(tit)}. Use as setas para ler cada leitura." data-v="${v.join(',')}" data-l="${lim.join(',')}" data-u="${u}">` +
    `<svg class="g" viewBox="0 0 640 220" role="img" aria-label="${esc(tit)}: última leitura ${virg(v[n - 1])} ${u}; atenção ${virg(lim[0])}; crítico ${virg(lim[1])}${k > 0 ? `; limite de atenção cruzado há ${n - 1 - k} h` : ''}">` +
    `<rect class="g-faixa-cr" x="${GL}" y="${GT}" width="${GR - GL}" height="${(Y(lim[1]) - GT).toFixed(1)}"/><rect class="g-faixa-at" x="${GL}" y="${Y(lim[1]).toFixed(1)}" width="${GR - GL}" height="${(Y(lim[0]) - Y(lim[1])).toFixed(1)}"/>`;
  for (let i = 0; i <= 4; i++) { const t = lo + i * passo; s += `<path class="g-grade" d="M${GL} ${Y(t).toFixed(1)}H${GR}"/><text class="g-t" x="${GL - 8}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end">${f(t)}</text>`; }
  s += `<text class="g-t" x="0" y="8">${u}</text><path class="g-eixo" d="M${GL} ${GB}H${GR}M${GL} ${GT}V${GB}"/>` +
    `<path class="g-lim-at" d="M${GL} ${Y(lim[0]).toFixed(1)}H${GR}"/><text class="g-tx-at" x="${GL + 6}" y="${(Y(lim[0]) - 5).toFixed(1)}">atenção ${f(lim[0])}</text>` +
    `<path class="g-lim-cr" d="M${GL} ${Y(lim[1]).toFixed(1)}H${GR}"/><text class="g-tx-cr" x="${GL + 6}" y="${(Y(lim[1]) - 5).toFixed(1)}">crítico ${f(lim[1])}</text>` +
    `<polyline class="g-linha" points="${v.map((x, i) => `${X(i).toFixed(1)},${Y(x).toFixed(1)}`).join(' ')}"/>`;
  if (k > 0) s += `<circle class="g-marca" cx="${X(k).toFixed(1)}" cy="${Y(v[k]).toFixed(1)}" r="5"/><text class="g-tx-at" x="${(X(k) + (X(k) < 200 ? 10 : -10)).toFixed(1)}" y="${(Y(v[k]) + 18).toFixed(1)}" text-anchor="${X(k) < 200 ? 'start' : 'end'}">cruzou ${f(lim[0])} · há ${n - 1 - k} h</text>`;
  s += `<circle class="g-ponto" cx="${X(n - 1).toFixed(1)}" cy="${Y(v[n - 1]).toFixed(1)}" r="4"/>`;
  [0, 5, 11, 17, 23].filter(i => i < n).forEach(i => { s += `<text class="g-t" x="${X(i).toFixed(1)}" y="208" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${i === n - 1 ? 'agora' : '−' + (n - 1 - i) + ' h'}</text>`; });
  return s + `<path class="g-cursor cur-l sem-cursor" d=""/><circle class="g-ponto cur-c sem-cursor" r="5" cx="0" cy="0"/></svg><div class="dica" hidden></div></div>`;
}
function cursor(gw, i) {
  const v = gw.dataset.v.split(',').map(Number), lim = gw.dataset.l.split(',').map(Number), u = gw.dataset.u, n = v.length, { X, Y } = geo(v, lim, u);
  i = Math.max(0, Math.min(n - 1, i)); gw._i = i;
  const x = X(i), y = Y(v[i]), dica = gw.querySelector('.dica');
  gw.querySelector('.cur-l').setAttribute('d', `M${x.toFixed(1)} ${GT}V${GB}`);
  const c = gw.querySelector('.cur-c'); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
  gw.querySelectorAll('.sem-cursor').forEach(e => e.classList.remove('sem-cursor'));
  dica.hidden = false; dica.textContent = `${i === n - 1 ? 'agora' : 'há ' + (n - 1 - i) + ' h'} · ${virg(v[i])} ${u} · ${nivel(v[i], lim)}`;
  dica.style.left = Math.min(88, Math.max(12, x / 640 * 100)) + '%'; dica.style.top = (y / 220 * 100) + '%';
}
function esconde(gw) { gw.querySelector('.cur-l').classList.add('sem-cursor'); gw.querySelector('.cur-c').classList.add('sem-cursor'); gw.querySelector('.dica').hidden = true; }
document.addEventListener('pointermove', e => {
  const gw = e.target.closest && e.target.closest('.gw'); if (!gw) return;
  const svg = gw.querySelector('svg'), r = svg.getBoundingClientRect(), n = gw.dataset.v.split(',').length;
  cursor(gw, Math.round(((e.clientX - r.left) / r.width * 640 - GL) / (GR - GL) * (n - 1)));
});
document.addEventListener('pointerout', e => { const gw = e.target.closest && e.target.closest('.gw'); if (gw && !gw.contains(e.relatedTarget) && document.activeElement !== gw) esconde(gw); });
document.addEventListener('focusin', e => { const gw = e.target.classList && e.target.classList.contains('gw') ? e.target : null; if (gw) cursor(gw, gw.dataset.v.split(',').length - 1); });
document.addEventListener('focusout', e => { if (e.target.classList && e.target.classList.contains('gw')) esconde(e.target); });
document.addEventListener('keydown', e => {
  const gw = e.target.classList && e.target.classList.contains('gw') ? e.target : null; if (!gw) return;
  const n = gw.dataset.v.split(',').length, d = { ArrowLeft: gw._i - 1, ArrowRight: gw._i + 1, Home: 0, End: n - 1 }[e.key];
  if (d !== undefined) { e.preventDefault(); cursor(gw, d); }
});
// Sparkline de 24 h por linha (decorativa: o valor está na coluna ao lado)
function spark(v, c) {
  const mn = Math.min(...v), d = (Math.max(...v) - mn) || 1, p = v.map((x, i) => [(2 + i * 84 / (v.length - 1)).toFixed(1), (21 - (x - mn) / d * 18).toFixed(1)]);
  return `<svg class="spark" viewBox="0 0 88 24" aria-hidden="true"><polyline class="l" points="${p.map(a => a.join(',')).join(' ')}"/><circle class="g-${c}" cx="${p[p.length - 1][0]}" cy="${p[p.length - 1][1]}" r="3"/></svg>`;
}
// ---------- Tabela de equipamentos: linhas de 40px, colunas ordenáveis ----------
const COLS = [['id', 'Equipamento'], ['st', 'Status'], ['local', 'Local'], ['crit', 'Criticidade'], ['t', 'Temp.', 'num'], ['v', 'Vib.', 'num']];
const chave = (e, k) => k === 'id' ? e.id : k === 'st' ? ORD[status(e)] : k === 'crit' ? CR[e.crit] : k === 'local' ? e.local : (e[k] == null ? -1 : e[k]);
const ordena = l => { const o = Fl.ord; return !o ? l : [...l].sort((a, b) => { const x = chave(a, o.k), y = chave(b, o.k); return (x > y ? 1 : x < y ? -1 : 0) * o.d || a.id.localeCompare(b.id); }); };
function tabelaEq(l) {
  const o = Fl.ord || {};
  const th = ([k, n, c]) => `<th scope="col" class="${c || ''}" aria-sort="${o.k === k ? (o.d > 0 ? 'ascending' : 'descending') : 'none'}"><button class="ord" data-o="${k}">${n}${IC('ordem', 16)}</button></th>`;
  return `<div class="rolagem"><table class="tab"><caption class="sr">Equipamentos monitorados. Use os botões do cabeçalho para ordenar.</caption><thead><tr>${COLS.map(th).join('')}<th scope="col">Vib. 24 h</th></tr></thead><tbody>${l.map(e => {
    const s = status(e), c = CLS[s];
    return `<tr${e.off ? ' class="off"' : ''}><th scope="row"><button class="eqb" data-e="${e.id}"><span>${e.id}</span> ${esc(e.nome)}</button></th><td>${tag(s)}</td><td>${esc(e.local)}</td><td>${crit(e.crit)}</td>` +
      (e.off ? '<td class="num">—<span class="sr"> sem leitura</span></td><td class="num">—<span class="sr"> sem leitura</span></td><td>Sensor offline</td>'
        : `<td class="num">${virg(e.t)}${un('°C')}</td><td class="num">${virg(e.v)}${un('mm/s')}</td><td>${spark(serie(e.v), c)}</td>`) + '</tr>';
  }).join('')}</tbody></table></div>`;
}
const itemEv = e => `<li><span class="mono">${fmt(e.h)}</span> · ${esc(e.a)}${e.eq ? ' · <span class="mono">' + e.eq + '</span>' : ''}<br>${esc(e.t)}</li>`;
const notif = () => { const n = S.alertas.filter(a => a.est !== 'Resolvido').length; if ($('notif')) { $('notif').textContent = n; $('notif').parentElement.setAttribute('aria-label', `Alertas abertos: ${n}`); } };

// ---------- Diálogo acessível (substitui prompt() e alert()), com variante de confirmação ----------
const dlgMsg = document.createElement('dialog');
dlgMsg.setAttribute('aria-labelledby', 'dm-t');
document.body.append(dlgMsg);
function caixa(titulo, corpo, aoConfirmar, rotulo = 'OK', perigo = false) {
  dlgMsg.innerHTML = `<form method="dialog"><h2 id="dm-t">${titulo}</h2>${corpo}<div class="acoes">${aoConfirmar ? '<button class="btn sec" value="cancel" formnovalidate>Cancelar</button>' : ''}<button class="btn${perigo ? ' perigo' : ''}" value="ok">${rotulo}</button></div></form>`;
  dlgMsg.onclose = () => { if (dlgMsg.returnValue === 'ok' && aoConfirmar) aoConfirmar(); dlgMsg.returnValue = ''; };
  dlgMsg.showModal();
}

// ---------- Visão geral ----------
const painelTec = () => {
  const at = S.alertas.filter(a => a.est !== 'Resolvido'), ag = at.filter(a => a.est === 'Aguardando atendimento'), em = at.filter(a => a.est === 'Em atendimento');
  const urg = at.filter(a => a.nivel === 'Crítico').length, meus = S.alertas.filter(a => a.resp === NOME && a.est === 'Resolvido');
  const lin = a => `<li><a class="it" href="alertas.html?a=${a.id}"><span class="m">${a.id} · ${a.eq} · ${ago(a.h)}</span><span>${tag(a.nivel)} · ${a.est}${a.resp ? ' · ' + esc(a.resp) : ''}</span><span class="leg">${esc(a.msg)}</span></a></li>`;
  const ord = [...at].sort((x, y) => (x.nivel === 'Crítico' ? 0 : 1) - (y.nivel === 'Crítico' ? 0 : 1) || new Date(y.h) - new Date(x.h));
  const prec = prior().filter(e => status(e) !== 'Normal');
  return `<div class="pg-h"><h1>Meu painel</h1></div>
  <dl class="kpis"><div><dt class="rot">Alertas ativos</dt><dd><span class="v">${at.length}</span></dd></div><div><dt>${st('cr', 'Críticos')}</dt><dd><span class="v">${urg}</span></dd></div><div><dt class="rot">Aguardando atendimento</dt><dd><span class="v">${ag.length}</span></dd></div><div><dt class="rot">Em atendimento</dt><dd><span class="v">${em.length}</span></dd></div><div><dt class="rot">Atendimentos concluídos</dt><dd><span class="v">${meus.length}</span></dd></div></dl>
  <div class="vg"><section class="pn" aria-labelledby="t-fila"><div class="pn-h"><h2 class="t" id="t-fila">Fila de atendimento</h2><a href="alertas.html">Abrir fila</a></div>${ord.length ? `<ul class="lst">${ord.map(lin).join('')}</ul>` : vazio('Nenhum alerta ativo', 'Quando uma leitura passar do limite, o alerta entra na fila.')}</section>
  <section class="pn" aria-labelledby="t-lei"><div class="pn-h"><h2 class="t" id="t-lei">Leituras recentes</h2><div><label class="sr" for="ge">Equipamento</label><select id="ge">${optsEq()}</select></div></div><div id="gr"></div></section></div>
  <section class="pn" aria-labelledby="t-pri"><div class="pn-h"><h2 class="t" id="t-pri">Equipamentos que precisam de atenção</h2></div>${prec.length ? tabelaEq(ordena(prec)) : vazio('Nenhum equipamento fora do normal', 'Todos os equipamentos estão dentro dos limites e comunicando.')}</section>`;
};
P['visao-geral'] = () => {
  if (!gestor) return painelTec();
  const n = s => S.eq.filter(e => status(e) === s).length, ab = S.alertas.filter(a => a.est !== 'Resolvido').length;
  const rec = S.alertas.slice(0, 4);
  return `<div class="pg-h"><h1>Visão geral</h1><div class="acoes"><button class="btn sec" id="rst">${IC('atualizar')} Restaurar dados de demonstração</button><button class="btn" id="sim">${IC('mais')} Simular ocorrência (demonstração)</button></div></div>
  <dl class="kpis"><div><dt class="rot">Equipamentos cadastrados</dt><dd><span class="v">${S.eq.length}</span></dd></div>${[['Normal', 'Normais'], ['Atenção', 'Em alerta'], ['Crítico', 'Críticos'], ['Offline', 'Sem comunicação']].map(([s, r]) => `<div><dt>${st(CLS[s], r)}</dt><dd><span class="v">${n(s)}</span>${un('equip.')}</dd></div>`).join('')}<div><dt class="rot">Alertas abertos</dt><dd><span class="v">${ab}</span></dd></div></dl>
  <div class="vg"><section class="pn" aria-labelledby="t-lei"><div class="pn-h"><h2 class="t" id="t-lei">Leituras das últimas 24 h</h2><div><label class="sr" for="ge">Equipamento</label><select id="ge">${optsEq()}</select></div></div><div id="gr"></div></section>
  <section class="pn" aria-labelledby="t-rec"><div class="pn-h"><h2 class="t" id="t-rec">Alertas recentes</h2><a href="alertas.html">Ver todos</a></div>${rec.length ? `<ul class="lst">${rec.map(a => `<li><a class="it" href="alertas.html?a=${a.id}"><span class="m">${a.id} · ${a.eq} · ${ago(a.h)}</span><span>${tag(a.nivel)} · ${a.est}</span><span class="leg">${esc(a.msg)}</span></a></li>`).join('')}</ul>` : vazio('Nenhum alerta', 'Quando uma leitura passar do limite, o alerta aparece aqui.')}</section></div>
  <section class="pn" aria-labelledby="t-pri"><div class="pn-h"><h2 class="t" id="t-pri">Equipamentos por prioridade</h2><a href="equipamentos.html">Abrir lista completa</a></div>${tabelaEq(ordena(prior()))}</section>`;
};
Z['visao-geral'] = () => {
  const ge = $('ge'); ge.value = Fl.ge || 'MB-02';
  const graf = () => {
    const e = S.eq.find(x => x.id === ge.value);
    $('gr').innerHTML = e.off ? `<div class="pn-c">${offTela(e)}</div>` : `<div class="pn-c"><h3 class="t">Vibração · ${e.id}</h3>${grafico(serie(e.v), e.lim.v, 'mm/s', 'Vibração de ' + e.id)}</div><div class="pn-c"><h3 class="t">Temperatura · ${e.id}</h3>${grafico(serie(e.t), e.lim.t, '°C', 'Temperatura de ' + e.id)}</div>`;
  };
  ge.onchange = () => { Fl.ge = ge.value; graf(); };
  graf();
  if (!gestor) return;
  $('rst').onclick = () => caixa('Restaurar dados de exemplo?', '<p>Equipamentos, alertas e histórico voltam ao estado inicial. As alterações feitas nesta sessão serão perdidas.</p>', () => { restaurar(); desenhar(); aviso('Dados de exemplo restaurados.'); }, 'Restaurar', true);
  $('sim').onclick = e => espera(e.currentTarget, () => {
    const on = S.eq.filter(x => !x.off), n = on.filter(x => status(x) === 'Normal'), l = n.length ? n : on;
    const eq = l[Math.floor(Math.random() * l.length)], temp = Math.random() < .5;
    if (temp) eq.t = eq.lim.t[1] + 3; else eq.v = +(eq.lim.v[1] + 0.4).toFixed(1);
    const id = 'AL-' + (Math.max(...S.alertas.map(a => +a.id.slice(3))) + 1);
    S.alertas.unshift({ id, eq: eq.id, nivel: 'Crítico', est: 'Aguardando atendimento', obs: [], h: new Date().toISOString(),
      msg: temp ? `Temperatura de ${eq.t} °C acima do limite crítico de ${eq.lim.t[1]} °C` : `Vibração de ${virg(eq.v)} mm/s acima do limite crítico de ${virg(eq.lim.v[1])} mm/s` });
    reg(`Alerta ${id} gerado por evento de exemplo`, eq.id);
    desenhar(); aviso(`${id} gerado em ${eq.id}.`);
  });
};

// ---------- Equipamentos (tabela, detalhe e cadastro guiado) ----------
P.equipamentos = () => `<div class="pg-h"><h1>Equipamentos</h1><div class="acoes">${gestor ? `<button class="btn" data-w="abrir">${IC('mais')} Cadastrar equipamento</button>` : ''}</div></div>
  <div class="filtros"><div><label for="fs">Status</label><select id="fs">${opts(['Normal', 'Atenção', 'Crítico', 'Offline'], 'Todos')}</select></div>
  <div><label for="fl">Local</label><select id="fl">${opts(locais(), 'Todos')}</select></div>
  <div><label for="fc">Criticidade</label><select id="fc">${opts(['Alta', 'Média', 'Baixa'], 'Todas')}</select></div>
  <div><label for="fb">Busca</label><input id="fb" type="search"></div></div>
  <section class="pn" aria-label="Lista de equipamentos" id="lista"></section><dialog id="dlg"></dialog><dialog id="wz"><div></div></dialog>`;
Z.equipamentos = () => {
  if (Fl.fb === undefined && q.get('q')) Fl.fb = q.get('q');
  const f = i => Fl[i] || '';
  liga(['fs', 'fl', 'fc', 'fb'], () => {
    const l = S.eq.filter(e => (!f('fs') || status(e) === f('fs')) && (!f('fl') || e.local === f('fl')) && (!f('fc') || e.crit === f('fc')) && (e.id + e.nome + e.local).toLowerCase().includes(f('fb').toLowerCase()));
    $('lista').innerHTML = l.length ? tabelaEq(ordena(l)) : vazio('Nenhum equipamento encontrado', 'Nenhum equipamento combina com os filtros e a busca atuais.', limpar);
  });
};
function detalhe(id) {
  const e = S.eq.find(x => x.id === id), d = $('dlg');
  d.setAttribute('aria-labelledby', 'dlg-t');
  d.innerHTML = `<h2 id="dlg-t"><span class="mono">${e.id}</span> · ${esc(e.nome)}</h2><p>${tag(status(e))} · ${esc(e.local)} · criticidade ${crit(e.crit)}</p>
    ${e.off ? offTela(e) : `<div class="pn"><div class="pn-c"><h3 class="t">Vibração</h3>${grafico(serie(e.v), e.lim.v, 'mm/s', 'Vibração de ' + e.id)}</div><div class="pn-c"><h3 class="t">Temperatura</h3>${grafico(serie(e.t), e.lim.t, '°C', 'Temperatura de ' + e.id)}</div></div>`}
    <h3 class="t">Sensores</h3><ul class="lst pn">${[['Temperatura', 'ST'], ['Vibração', 'SV']].map(([n, p]) => `<li class="pn-c">${n} · <span class="mono">${p}-${esc(e.id)}</span> ${e.off ? st('of', 'Offline: sem sinal') : st('ok', 'Online')}</li>`).join('')}</ul>
    <h3 class="t">Linha do tempo</h3><ol class="linha">${S.eventos.filter(v => v.eq === e.id).map(itemEv).join('') || '<li>Sem eventos para este equipamento.</li>'}</ol>
    <div class="acoes">${gestor ? `<button class="btn perigo" data-rm="${e.id}">Remover equipamento</button>` : ''}<form method="dialog"><button class="btn">Fechar</button></form></div>`;
  d.showModal();
}
const PASSOS = [
  ['Identificação', () => '<label for="w-id">Código</label><input id="w-id" placeholder="Ex.: MB-04"><label for="w-nome">Nome</label><input id="w-nome">'],
  ['Local e criticidade', () => `<label for="w-local">Local</label><select id="w-local">${locais().map(l => `<option>${l}</option>`).join('')}</select><label for="w-crit">Criticidade</label><select id="w-crit"><option>Alta</option><option>Média</option><option>Baixa</option></select>`],
  ['Leitura inicial', () => '<label for="w-t">Temperatura (°C)</label><input id="w-t" type="number" step="0.1"><label for="w-v">Vibração (mm/s)</label><input id="w-v" type="number" step="0.1">'],
  ['Revisão', () => `<ul class="obs"><li>${esc(W.id)} · ${esc(W.nome)}</li><li>${esc(W.local)} · criticidade ${W.crit}</li><li class="mono">${W.t} °C · ${W.v} mm/s</li></ul><p class="leg gap">Limites padrão: 70 e 85 °C, 4,5 e 7,1 mm/s.</p>`]
];
let W = {}, passo = 0;
function wz(erro) {
  const d = $('wz');
  d.setAttribute('aria-labelledby', 'wz-t');
  d.querySelector('div').innerHTML = `<h2 id="wz-t">Cadastro guiado · passo ${passo + 1} de 4: ${PASSOS[passo][0]}</h2><p class="erro" role="alert">${erro || ''}</p>${PASSOS[passo][1]()}
    <div class="acoes">${passo ? '<button class="btn sec" data-w="volt">Voltar</button>' : ''}<button class="btn sec" data-w="canc">Cancelar</button><button class="btn" data-w="${passo === 3 ? 'fim' : 'prox'}">${passo === 3 ? 'Salvar equipamento' : 'Avançar'}</button></div>`;
  d.querySelectorAll('[id^=w-]').forEach(i => { if (W[i.id.slice(2)] !== undefined) i.value = W[i.id.slice(2)]; });
  if (!d.open) d.showModal();
}
const cap = () => $('wz').querySelectorAll('[id^=w-]').forEach(i => { if (i.id !== 'wz-t') W[i.id.slice(2)] = i.value.trim(); });
function avanca() {
  cap();
  if (passo === 0) {
    if (!W.id || !W.nome) return wz('Preencha código e nome.');
    if (S.eq.some(e => e.id.toLowerCase() === W.id.toLowerCase())) return wz('Já existe equipamento com este código.');
  }
  if (passo === 2 && (W.t === '' || W.v === '' || isNaN(+W.t) || isNaN(+W.v))) return wz('Informe temperatura e vibração.');
  passo++; wz();
}

// ---------- Alertas: lista + painel lateral (master-detail), atalhos J, K e R ----------
let selA = q.get('a');
P.alertas = () => `<div class="pg-h"><h1>Alertas</h1></div><div class="filtros">
  <div><label for="ae">Situação</label><select id="ae">${opts(['Aguardando atendimento', 'Em atendimento', 'Resolvido'], 'Todas')}</select></div>
  <div><label for="an">Nível</label><select id="an">${opts(['Atenção', 'Crítico'], 'Todos')}</select></div>
  <div><label for="aq">Equipamento</label><select id="aq">${optsEq(true)}</select></div></div>
  <div class="md"><section class="pn" aria-label="Lista de alertas"><div class="la-box"><ul class="la" id="la"></ul></div><p class="dica-teclas"><kbd>J</kbd> <kbd>K</kbd> navegam · <kbd>R</kbd> reconhece o alerta aberto</p></section><section class="pn" id="det" aria-label="Detalhe do alerta"></section></div>`;
const filtA = () => { const f = i => Fl[i] || ''; return S.alertas.filter(a => (!f('ae') || a.est === f('ae')) && (!f('an') || a.nivel === f('an')) && (!f('aq') || a.eq === f('aq'))); };
function pintaA() {
  const l = filtA(); if (!l.some(a => a.id === selA)) selA = l[0] ? l[0].id : null;
  $('la').innerHTML = l.length ? l.map(a => `<li><button class="al-it" data-sel="${a.id}" aria-current="${a.id === selA}"><span class="l1"><span><span class="mono">${a.id}</span> · ${a.eq}</span><span class="m">${ago(a.h)}</span></span><span class="l2">${tag(a.nivel)} · ${a.est} · ${esc(a.msg)}</span></button></li>`).join('')
    : `<li>${vazio('Nenhum alerta com esses filtros', 'Mude a situação, o nível ou o equipamento para ver outros alertas.', limpar)}</li>`;
  const a = S.alertas.find(x => x.id === selA);
  if (!a) { $('det').innerHTML = vazio('Nenhum alerta selecionado', 'Escolha um alerta na lista para ver o detalhe e tratar.'); return; }
  const ev = S.eventos.filter(v => v.eq === a.eq).slice(0, 5);
  $('det').innerHTML = `<div class="pn-h"><h2 class="t" id="det-h" tabindex="-1"><span class="mono">${a.id}</span> · ${a.eq}</h2>${tag(a.nivel)}</div>
    <div class="pn-c"><p>${esc(a.msg)}.</p><dl class="dl"><dt>Situação</dt><dd>${a.est}</dd><dt>Gerado</dt><dd class="mono">${fmt(a.h)} (${ago(a.h)})</dd><dt>Equipamento</dt><dd>${esc(nomeEq(a.eq))}</dd><dt>Responsável</dt><dd>${a.resp ? esc(a.resp) : 'Não atribuído'}</dd><dt>Diagnóstico</dt><dd>${a.diag ? esc(a.diag) : '—'}</dd><dt>Ação realizada</dt><dd>${a.acao ? esc(a.acao) : '—'}</dd></dl>
    ${a.est === 'Resolvido' ? '<p class="leg">Ocorrência resolvida. Não há ações pendentes.</p>' : !gestor ? `<div class="acoes">${a.est === 'Aguardando atendimento' ? `<button class="btn" data-a="${a.id}" data-s="Em atendimento">Iniciar atendimento</button>` : `<button class="btn sec" data-a="${a.id}" data-s="diag">Registrar diagnóstico e ação</button><button class="btn" data-a="${a.id}" data-s="Resolvido">Registrar resolução</button>`}<button class="btn sec" data-a="${a.id}" data-s="obs">Registrar observação</button></div>` : '<p class="leg">Perfil Gestor: acompanhamento somente leitura. O atendimento é feito pelo técnico.</p>'}</div>
    <div class="pn-c"><h3 class="t">Observações</h3>${a.obs.length ? `<ul class="obs">${a.obs.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : '<p class="leg">Nenhuma observação registrada.</p>'}</div>
    <div class="pn-c"><h3 class="t">Mudanças de status</h3>${(a.hist || []).length ? `<ol class="linha">${HIST_T(a)}</ol>` : '<p class="leg">Sem mudanças de status.</p>'}</div>
    <div class="pn-c"><h3 class="t">Histórico do equipamento</h3>${ev.length ? `<ol class="linha">${ev.map(itemEv).join('')}</ol>` : '<p class="leg">Sem eventos.</p>'}</div>`;
}
Z.alertas = () => liga(['ae', 'an', 'aq'], pintaA);
function muda(a, s) {
  exige(s === 'Resolvido' ? 'alerta.resolver' : 'alerta.atender');
  if (s === 'Resolvido' && !a.diag) { caixa('Falta o diagnóstico', '<p>Registre o diagnóstico e a ação realizada antes de resolver.</p>'); return; }
  (a.hist = a.hist || []).push({ h: new Date().toISOString(), por: NOME, de: a.est, para: s });
  if (s === 'Em atendimento') a.resp = NOME;
  a.est = s; const t = s === 'Resolvido' ? 'resolvido' : s.toLowerCase();
  reg(`Alerta ${a.id} ${s === 'Resolvido' ? 'encerrado' : t}`, a.eq); salvar(); notif(); pintaA();
  if ($('det-h')) $('det-h').focus(); aviso(`${a.id} ${t}.`);
}
document.addEventListener('keydown', e => {
  if (pag !== 'alertas' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase(); if (!['j', 'k', 'r'].includes(k)) return;
  const l = filtA(); if (!l.length) return; e.preventDefault();
  const i = l.findIndex(a => a.id === selA);
  if (k === 'r') { const a = l[i]; if (!pode('alerta.atender')) { aviso('Só o técnico inicia atendimentos.'); return; } if (a && a.est === 'Aguardando atendimento') muda(a, 'Em atendimento'); else aviso('Só um alerta aberto pode ser reconhecido.'); return; }
  selA = l[Math.max(0, Math.min(l.length - 1, i + (k === 'j' ? 1 : -1)))].id; pintaA();
  const el = document.querySelector('.al-it[aria-current=true]'); if (el) { el.focus(); el.scrollIntoView({ block: 'nearest' }); }
});

// ---------- Histórico ----------
P.historico = () => `<div class="pg-h"><h1>${gestor ? 'Ocorrências e histórico' : 'Meus atendimentos'}</h1></div><div class="filtros">
  <div><label for="ha">Autor</label><select id="ha">${opts(['Marina Albuquerque', 'Carlos Souza', 'Sistema'], 'Todos')}</select></div>
  <div><label for="hq">Equipamento</label><select id="hq">${optsEq(true)}</select></div>
  <div><label for="hb">Busca</label><input id="hb" type="search"></div></div><section class="pn" aria-label="Eventos" id="lista"></section>`;
Z.historico = () => liga(['ha', 'hq', 'hb'], () => {
  const f = i => Fl[i] || '';
  const l = S.eventos.filter(e => (gestor || e.a === NOME) && (!f('ha') || e.a === f('ha')) && (!f('hq') || e.eq === f('hq')) && e.t.toLowerCase().includes(f('hb').toLowerCase()));
  $('lista').innerHTML = l.length ? `<div class="rolagem"><table class="tab"><caption class="sr">Eventos registrados, do mais recente ao mais antigo</caption><thead><tr><th scope="col">Quando</th><th scope="col">Autor</th><th scope="col">Equip.</th><th scope="col">Evento</th></tr></thead><tbody>${l.map(e => `<tr><td class="mono">${fmt(e.h)}</td><td>${esc(e.a)}</td><td class="mono">${e.eq || '—'}</td><td class="w">${esc(e.t)}</td></tr>`).join('')}</tbody></table></div>` : vazio('Nenhum evento encontrado', 'Nenhum registro combina com o autor, o equipamento e a busca atuais.', limpar);
});

// ---------- Relatórios ----------
P.relatorios = () => { exige('relatorios'); return `<div class="pg-h"><h1>Relatórios</h1><div class="acoes"><button class="btn" id="pdf">${IC('baixar')} Exportar PDF</button></div></div><div class="filtros">
  <div><label for="re">Equipamento</label><select id="re">${optsEq()}</select></div>
  <div><label for="rp">Período</label><select id="rp"><option value="24">Últimas 24 h</option><option value="12">Últimas 12 h</option><option value="6">Últimas 6 h</option></select></div>
  <div class="chk"><input type="checkbox" class="met" id="mt" value="t" checked><label for="mt">Temperatura</label></div>
  <div class="chk"><input type="checkbox" class="met" id="mv" value="v" checked><label for="mv">Vibração</label></div></div><div id="rel"></div>`; };
Z.relatorios = () => {
  const est = a => [Math.min(...a), a.reduce((s, n) => s + n, 0) / a.length, Math.max(...a)].map(n => virg(n.toFixed(1)));
  const nm = { t: ['Temperatura', '°C'], v: ['Vibração', 'mm/s'] };
  const rep = () => {
    const e = S.eq.find(x => x.id === $('re').value), n = +$('rp').value, m = [...document.querySelectorAll('.met:checked')].map(x => x.value);
    if (e.off) { $('rel').innerHTML = offTela(e); return; }
    if (!m.length) { $('rel').innerHTML = vazio('Nenhuma métrica selecionada', 'Marque temperatura, vibração ou as duas para montar o relatório.'); return; }
    const d = { t: serie(e.t).slice(-n), v: serie(e.v).slice(-n) };
    $('rel').innerHTML = `<h2 class="t"><span class="mono">${e.id}</span> · ${esc(e.nome)}</h2><p class="leg">Gerado em ${fmt(new Date())} por ${esc(NOME)}. Dados de exemplo.</p>
      <div class="pn"><div class="rolagem"><table class="tab"><caption class="sr">Mínimo, média e máximo no período</caption><thead><tr><td></td><th scope="col" class="num">Mín</th><th scope="col" class="num">Média</th><th scope="col" class="num">Máx</th></tr></thead><tbody>${m.map(k => `<tr><th scope="row">${nm[k][0]} (${nm[k][1]})</th>${est(d[k]).map(x => `<td class="num">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
      <p>Alertas deste equipamento: <span class="mono">${S.alertas.filter(x => x.eq === e.id).length}</span></p>
      <div class="vg">${m.map(k => `<div class="pn"><div class="pn-c"><h3 class="t">${nm[k][0]}</h3>${grafico(d[k], e.lim[k], nm[k][1], nm[k][0] + ' de ' + e.id)}</div></div>`).join('')}</div>
      <h3 class="t">Leituras</h3><div class="pn"><div class="rolagem"><table class="tab"><caption class="sr">Leituras no período</caption><thead><tr><th scope="col">Leitura</th>${m.map(k => `<th scope="col" class="num">${nm[k][0]} (${nm[k][1]})</th>`).join('')}</tr></thead><tbody>${d.t.map((_, i) => `<tr><th scope="row">há ${n - 1 - i} h</th>${m.map(k => `<td class="num">${virg(d[k][i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  };
  document.querySelectorAll('.met').forEach(c => c.onchange = rep);
  liga(['re', 'rp'], rep);
  $('pdf').onclick = e => espera(e.currentTarget, () => { reg('Relatório exportado em PDF: ' + $('re').value, $('re').value); aviso('Relatório aberto para impressão. Escolha “Salvar como PDF”.'); print(); });
};

// ---------- Limites (edição só para o Gestor) ----------
P.limites = () => {
  const ro = gestor ? '' : 'readonly', c = (e, k, i, r) => `<td><input type="number" step="0.1" value="${e.lim[k][i]}" ${ro} aria-label="${e.id}: ${r}"></td>`;
  return `<div class="pg-h"><h1>Limites</h1></div>${gestor ? '<p>Os status são recalculados com os novos limites ao salvar cada linha.</p>' : '<p class="leg">Somente leitura: apenas o perfil Gestor edita limites.</p>'}
  <section class="pn" aria-label="Limites por equipamento"><div class="rolagem"><table class="tab fr"><caption class="sr">Limites de atenção e crítico por equipamento</caption><thead><tr><th scope="col">Equipamento</th><th scope="col">Temp. atenção (°C)</th><th scope="col">Temp. crítico (°C)</th><th scope="col">Vib. atenção (mm/s)</th><th scope="col">Vib. crítico (mm/s)</th><th scope="col">Status</th>${gestor ? '<th scope="col">Ação</th>' : ''}</tr></thead><tbody>${
    S.eq.map(e => `<tr><th scope="row" class="mono">${e.id}</th>${c(e, 't', 0, 'temperatura atenção')}${c(e, 't', 1, 'temperatura crítico')}${c(e, 'v', 0, 'vibração atenção')}${c(e, 'v', 1, 'vibração crítico')}<td>${tag(status(e))}</td>${gestor ? `<td><button class="btn sec" data-sl="${e.id}">Salvar</button></td>` : ''}</tr>`).join('')}</tbody></table></div></section>`;
};

// ---------- Ações (delegação de eventos) ----------
main.addEventListener('click', ev => { try { cliques(ev); } catch (err) { aviso(err.message); } });
function cliques(ev) {
  const b = k => ev.target.closest(`[${k}]`);
  let x;
  if ((x = b('data-o'))) { const k = x.dataset.o, o = Fl.ord || {}; Fl.ord = { k, d: o.k === k ? -o.d : 1 }; Fl._f = `[data-o="${k}"]`; desenhar(); }
  else if ((x = b('data-retry'))) { q.delete('estado'); desenhar(); }
  else if ((x = b('data-lf'))) { ['fs', 'fl', 'fc', 'fb', 'ae', 'an', 'aq', 'ha', 'hq', 'hb'].forEach(i => delete Fl[i]); desenhar(); }
  else if ((x = b('data-sel'))) { selA = x.dataset.sel; pintaA(); const el = document.querySelector('.al-it[aria-current=true]'); if (el) el.focus(); }
  else if ((x = b('data-a'))) {
    const a = S.alertas.find(z => z.id === x.dataset.a), s = x.dataset.s;
    if (s === 'diag') {
      exige('alerta.diagnosticar');
      caixa('Diagnóstico de ' + a.id, '<label for="dm-d">Diagnóstico</label><textarea id="dm-d" rows="2" required></textarea><label for="dm-c">Ação realizada</label><textarea id="dm-c" rows="2" required></textarea>', () => {
        const d = $('dm-d').value.trim(), c = $('dm-c').value.trim();
        if (!d || !c) { aviso('Preencha diagnóstico e ação: nada foi registrado.'); return; }
        a.diag = d; a.acao = c; reg(`Diagnóstico em ${a.id}: ${d}. Ação: ${c}`, a.eq); salvar(); pintaA(); aviso('Diagnóstico registrado.');
      }, 'Registrar');
    } else if (s === 'obs') {
      exige('alerta.obs');
      caixa('Observação para ' + a.id, '<label for="dm-obs">Observação</label><textarea id="dm-obs" rows="3" required autofocus></textarea>', () => {
        const t = $('dm-obs').value.trim();
        if (!t) { aviso('Observação vazia: nada foi registrado.'); return; }
        a.obs.push(`${NOME}: ${t}`); reg(`Observação em ${a.id}: ${t}`, a.eq); salvar(); pintaA(); aviso(`Observação registrada em ${a.id}.`);
      }, 'Registrar');
    } else if (s === 'Resolvido') caixa(`Marcar ${a.id} como resolvido?`, '<p>O alerta sai da lista de abertos e fica no histórico. Esta ação não pode ser desfeita.</p>', () => espera(x, () => muda(a, s)), 'Marcar como resolvido', true);
    else espera(x, () => muda(a, s));
  } else if ((x = b('data-rm'))) {
    exige('equip.remover'); const id = x.dataset.rm;
    caixa(`Remover ${id}?`, '<p>O equipamento sai da lista. Alertas e histórico já registrados são mantidos.</p>', () => { S.eq = S.eq.filter(e => e.id !== id); reg(`Equipamento ${id} removido`, id); $('dlg').close(); desenhar(); aviso(`${id} removido.`); }, 'Remover', true);
  } else if ((x = b('data-e'))) detalhe(x.dataset.e);
  else if ((x = b('data-w'))) {
    const k = x.dataset.w; exige('equip.criar');
    if (k === 'abrir') { W = {}; passo = 0; wz(); }
    else if (k === 'canc') $('wz').close();
    else if (k === 'volt') { cap(); passo--; wz(); }
    else if (k === 'prox') avanca();
    else espera(x, () => {
      const id = W.id.toUpperCase();
      S.eq.push({ id, nome: W.nome, local: W.local, crit: W.crit, t: +W.t, v: +W.v, lim: JSON.parse(JSON.stringify(LIM)) });
      reg(`Equipamento ${id} cadastrado (${W.nome})`, id);
      $('wz').close(); desenhar(); aviso(`${id} cadastrado.`);
    });
  } else if ((x = b('data-sl'))) {
    exige('limites.editar');
    const e = S.eq.find(z => z.id === x.dataset.sl), [ta, tc, va, vc] = [...x.closest('tr').querySelectorAll('input')].map(i => +i.value);
    if (!(ta > 0 && va > 0 && ta < tc && va < vc)) { caixa('Limites inválidos', '<p>Use valores positivos, com o limite de atenção menor que o crítico.</p>'); return; }
    espera(x, () => {
      e.lim = { t: [ta, tc], v: [va, vc] };
      reg(`Limites alterados: temperatura ${ta}/${tc} °C, vibração ${virg(va)}/${virg(vc)} mm/s`, e.id);
      desenhar(); aviso(`Limites de ${e.id} salvos.`);
    });
  }
}
function monta() {
  try {
    if (q.get('estado') === 'erro') throw new Error('Falha ao carregar os dados');
    main.innerHTML = P[pag]();
    if (Z[pag]) Z[pag]();
    salvar();
  } catch (err) { main.innerHTML = erroTela(err.message); }
  main.removeAttribute('aria-busy'); notif();
  if (Fl._f) { const el = main.querySelector(Fl._f); if (el) el.focus(); Fl._f = null; }
}
function desenhar() { monta(); }
// Primeira carga: esqueleto curto. Use ?estado=carregando para manter o esqueleto na tela.
main.setAttribute('aria-busy', 'true'); main.innerHTML = esqueleto();
if (q.get('estado') !== 'carregando') setTimeout(monta, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 400);
