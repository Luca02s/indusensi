/* Página Planos: configurador de proposta comercial.
   Estado salvo no localStorage: 'is-config' (configuração), além de 'is-proposta' e 'is-sensores',
   que continuam alimentando o contador do header e a página Contato. Dados pessoais não são salvos. */
(function () {
  const form = document.getElementById('cfg');
  if (!form) return;

  // ---------- Tabela comercial (alterar preços aqui E nos textos de planos.html) ----------
  const PLANOS = {
    basico: { nome: 'Básico', preco: 149, limite: 5 },
    intermediario: { nome: 'Intermediário', preco: 349, limite: 15 },
    avancado: { nome: 'Avançado', preco: 799, limite: 40 }
  };
  const SERVICOS = {
    instalacao: { nome: 'Instalação de sensores', preco: 250, por: 'equipamento' },
    implantacao: { nome: 'Implantação e configuração', preco: 490, por: 'projeto' },
    treinamento: { nome: 'Treinamento operacional', preco: 350, por: 'sessão' },
    integracao: { nome: 'Integração ERP/SCADA' },
    consultoria: { nome: 'Consultoria em manutenção' }
  };
  const MODALIDADE = { compra: 'Compra', locacao: 'Locação' };
  const KIT = 'Kit InduSense Monitoramento 360°';
  const MAXIMO = Math.max(...Object.values(PLANOS).map(p => p.limite));

  const $ = id => document.getElementById(id);
  const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' ');
  const inteiro = (s, min, max) => /^\d+$/.test(s) && +s >= min && +s <= max ? +s : null;
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  // ---------- Estado ----------
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const vazio = () => ({ plano: '', qtd: '', modalidade: '', kits: '', kitsManual: false, servicos: [], sessoes: '1' });

  function carregar() {
    const s = vazio(), salvo = ler('is-config');
    if (salvo && typeof salvo === 'object') {
      for (const k of ['qtd', 'kits', 'sessoes']) if (typeof salvo[k] === 'string') s[k] = salvo[k].slice(0, 6);
      s.plano = PLANOS[salvo.plano] ? salvo.plano : '';
      s.modalidade = MODALIDADE[salvo.modalidade] ? salvo.modalidade : '';
      s.kitsManual = !!salvo.kitsManual;
      s.servicos = Array.isArray(salvo.servicos) ? Object.keys(SERVICOS).filter(i => salvo.servicos.includes(i)) : [];
      return s;
    }
    // Primeira visita após a atualização: aproveita a proposta salva no formato anterior
    const antigos = ler('is-proposta');
    if (Array.isArray(antigos)) {
      const ids = antigos.map(i => String(i && i.id));
      s.plano = Object.keys(PLANOS).reverse().find(p => ids.includes('plano-' + p)) || '';
      s.servicos = Object.keys(SERVICOS).filter(i => ids.includes('serv-' + i));
    }
    s.modalidade = { Venda: 'compra', Aluguel: 'locacao' }[ler('is-sensores')] || '';
    return s;
  }
  let S = carregar();

  // ---------- Cálculo (uma única fonte para a tela e para o texto da proposta) ----------
  function calcular() {
    const qtd = inteiro(S.qtd, 1, 9999);
    const personalizada = qtd !== null && qtd > MAXIMO;
    const plano = PLANOS[S.plano];
    const incompativel = !personalizada && !!plano && qtd !== null && qtd > plano.limite;
    const indicado = qtd === null ? '' : Object.keys(PLANOS).find(p => qtd <= PLANOS[p].limite) || '';
    const kits = inteiro(S.kits, 0, 9999) || 0;
    const mensal = [], inicial = [], orcamento = [];
    let totMensal = null, totInicial = 0;

    if (personalizada) {
      mensal.push(['Assinatura personalizada', 'Sob orçamento']);
      orcamento.push(`Assinatura para ${qtd} equipamentos`);
    } else if (plano && !incompativel) {
      mensal.push([`Plano ${plano.nome}`, reais(plano.preco)]); totMensal = plano.preco;
    } else if (plano) mensal.push([`Plano ${plano.nome}`, 'Ajuste o plano']);

    if (kits) {
      const txt = `${plural(kits, 'kit', 'kits')} de sensores`;
      if (S.modalidade === 'locacao') mensal.push([`Locação de ${txt}`, 'Sob orçamento']);
      else if (S.modalidade === 'compra') inicial.push([`Compra de ${txt}`, 'Sob orçamento']);
      orcamento.push(`${KIT}: ${plural(kits, 'kit', 'kits')} (${S.modalidade ? MODALIDADE[S.modalidade].toLowerCase() : 'modalidade a definir'})`);
    }

    for (const id of Object.keys(SERVICOS).filter(i => S.servicos.includes(i))) {
      const s = SERVICOS[id];
      if (!s.preco) { inicial.push([s.nome, 'Sob orçamento']); orcamento.push(s.nome); continue; }
      let n = 1;
      if (s.por === 'equipamento') n = qtd;
      if (s.por === 'sessão') n = inteiro(S.sessoes, 1, 99);
      if (!n) { inicial.push([s.nome, s.por === 'sessão' ? 'Informe as sessões' : 'Informe os equipamentos']); continue; }
      const detalhe = s.por === 'projeto' ? '' : ` (${n} × ${reais(s.preco)})`;
      inicial.push([s.nome + detalhe, 'a partir de ' + reais(s.preco * n)]); totInicial += s.preco * n;
    }

    const temOrcMensal = mensal.some(l => l[1] === 'Sob orçamento');
    const temOrcInicial = inicial.some(l => l[1] === 'Sob orçamento');
    const semValor = inicial.some(l => l[1].startsWith('Informe'));
    const textoMensal = personalizada ? 'Sob orçamento'
      : totMensal === null ? (incompativel ? 'Ajuste o plano' : 'Escolha um plano')
        : reais(totMensal) + '/mês' + (temOrcMensal ? ' + locação sob orçamento' : '');
    const textoInicial = totInicial ? 'A partir de ' + reais(totInicial) + (temOrcInicial ? ' + itens sob orçamento' : '')
      : temOrcInicial ? 'Sob orçamento' : semValor ? 'A calcular' : 'Nenhum item';
    return { qtd, personalizada, plano, incompativel, indicado, kits, mensal, inicial, orcamento, textoMensal, textoInicial };
  }

  // ---------- Tela ----------
  const linhas = (ul, dados, nada) => {
    ul.replaceChildren(...(dados.length ? dados : [[nada, '']]).map(([a, b]) => {
      const li = document.createElement('li'), n = document.createElement('span');
      n.textContent = a; li.append(n);
      if (b) { const v = document.createElement('strong'); v.textContent = b; li.append(v); }
      if (!dados.length) li.className = 'leg';
      return li;
    }));
  };

  function salvar(c) {
    gravar('is-config', S);
    const itens = [];
    if (c.personalizada) itens.push({ id: 'plano-personalizado', nome: `Proposta personalizada (${c.qtd} equipamentos)` });
    else if (c.plano) itens.push({ id: 'plano-' + S.plano, nome: `Plano ${c.plano.nome}${c.qtd ? ` (${plural(c.qtd, 'equipamento', 'equipamentos')})` : ''}` });
    if (c.kits) itens.push({ id: 'kit-sensores', nome: `${KIT} (${c.kits})` });
    S.servicos.forEach(i => itens.push({ id: 'serv-' + i, nome: SERVICOS[i].nome }));
    gravar('is-proposta', itens);
    gravar('is-sensores', c.kits ? MODALIDADE[S.modalidade] || 'a definir' : 'não incluídos');
    document.dispatchEvent(new CustomEvent('proposta', { detail: itens.length }));
  }

  let fala;
  function desenhar(persistir = true) {
    const c = calcular();
    // controles
    document.querySelectorAll('input[name=plano]').forEach(r => { r.checked = !c.personalizada && r.value === S.plano; r.disabled = c.personalizada; });
    document.querySelectorAll('input[name=modalidade]').forEach(r => { r.checked = r.value === S.modalidade; });
    for (const [id, k] of [['qtd', 'qtd'], ['kits-q', 'kits'], ['sessoes', 'sessoes']]) if ($(id).value !== S[k]) $(id).value = S[k];
    Object.keys(SERVICOS).forEach(i => { $('c-' + i).checked = S.servicos.includes(i); });
    $('bloco-sessoes').hidden = !S.servicos.includes('treinamento');
    // botões dos cartões
    document.querySelectorAll('[data-plano]').forEach(b => {
      const on = !c.personalizada && b.dataset.plano === S.plano;
      b.setAttribute('aria-pressed', on); b.textContent = on ? 'Plano selecionado' : 'Selecionar plano';
      b.closest('.plano').classList.toggle('escolhido', on);
    });
    document.querySelectorAll('[data-servico]').forEach(b => {
      const on = S.servicos.includes(b.dataset.servico);
      b.setAttribute('aria-pressed', on); b.textContent = on ? 'Remover da proposta' : 'Adicionar à proposta';
    });
    // validação imediata das quantidades
    $('e-qtd').textContent = S.qtd !== '' && c.qtd === null ? 'Informe um número inteiro de 1 a 9999.' : '';
    $('e-kits').textContent = S.kits !== '' && inteiro(S.kits, 0, 9999) === null ? 'Informe um número inteiro de 0 a 9999.' : '';
    $('e-sessoes').textContent = S.servicos.includes('treinamento') && inteiro(S.sessoes, 1, 99) === null ? 'Informe de 1 a 99 sessões.' : '';
    for (const [id, e] of [['qtd', 'e-qtd'], ['kits-q', 'e-kits'], ['sessoes', 'e-sessoes']]) $(id).setAttribute('aria-invalid', !!$(e).textContent || (id === 'qtd' && c.incompativel));
    if (S.plano || c.personalizada) $('e-plano').textContent = '';
    if (S.modalidade || !c.kits) $('e-modalidade').textContent = '';
    // sugestão de plano
    const sug = $('sugestao'), p = sug.querySelector('p'), bt = sug.querySelector('button');
    let texto = '', rotulo = '', acao = '';
    if (c.personalizada) { texto = `Para ${c.qtd} equipamentos, acima do limite de ${MAXIMO}, a assinatura é definida sob medida.`; rotulo = 'Solicitar proposta personalizada'; acao = 'pedido'; }
    else if (c.incompativel) { texto = `O plano ${c.plano.nome} atende até ${c.plano.limite} equipamentos. Para ${c.qtd}, o indicado é o ${PLANOS[c.indicado].nome}.`; rotulo = `Mudar para ${PLANOS[c.indicado].nome}`; acao = c.indicado; }
    else if (!S.plano && c.indicado) { texto = `Para ${plural(c.qtd, 'equipamento', 'equipamentos')}, o plano indicado é o ${PLANOS[c.indicado].nome}.`; rotulo = `Selecionar ${PLANOS[c.indicado].nome}`; acao = c.indicado; }
    sug.hidden = !texto; if (p.textContent !== texto) p.textContent = texto; bt.textContent = rotulo; bt.dataset.acao = acao;
    // resumo
    $('res-eq').textContent = c.qtd ? `${plural(c.qtd, 'equipamento monitorado', 'equipamentos monitorados')}` : 'Informe a quantidade de equipamentos.';
    linhas($('res-mensal'), c.mensal, 'Nenhum plano selecionado');
    linhas($('res-inicial'), c.inicial, 'Nenhum item inicial');
    linhas($('res-orc'), c.orcamento.map(t => [t, '']), 'Nenhum item pendente');
    $('tot-mensal').textContent = c.textoMensal; $('tot-inicial').textContent = c.textoInicial;
    $('res-nota').hidden = !c.orcamento.length;
    $('enviar').textContent = c.personalizada ? 'Solicitar proposta personalizada' : 'Solicitar proposta comercial';
    // leitor de tela: anuncia os totais depois que a pessoa para de digitar
    clearTimeout(fala);
    if (persistir) { fala = setTimeout(() => { $('res-fala').textContent = `Mensal: ${c.textoMensal}. Inicial: ${c.textoInicial}.`; }, 700); salvar(c); }
  }

  // Qualquer mudança na configuração invalida um resumo já gerado
  function mudar(fn) { fn(); if (!$('resultado').hidden) voltarAoFormulario(); $('e-geral').textContent = ''; desenhar(); }
  const sugerirKits = () => { if (!S.kitsManual && S.modalidade) S.kits = calcular().qtd ? S.qtd : '1'; };
  const irPara = (id, foco) => {
    $(id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    if (foco) $(foco).focus({ preventScroll: true });
  };

  // ---------- Eventos ----------
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', e => {
    const t = e.target;
    mudar(() => {
      if (t.name === 'plano') S.plano = t.value;
      else if (t.name === 'modalidade') { S.modalidade = t.value; sugerirKits(); }
      else if (t.id === 'qtd') { S.qtd = t.value.trim(); sugerirKits(); }
      else if (t.id === 'kits-q') { S.kits = t.value.trim(); S.kitsManual = S.kits !== ''; }
      else if (t.id === 'sessoes') S.sessoes = t.value.trim();
      else if (t.type === 'checkbox') S.servicos = Object.keys(SERVICOS).filter(i => $('c-' + i).checked);
    });
  });
  document.querySelectorAll('[data-plano]').forEach(b => b.addEventListener('click', () => {
    mudar(() => { S.plano = b.dataset.plano; });
    const c = calcular();
    window.aviso(c.personalizada ? 'Acima de 40 equipamentos a proposta é personalizada.' : `Plano ${PLANOS[S.plano].nome} selecionado.`);
    irPara('configurador', 'qtd');
  }));
  document.querySelectorAll('[data-servico]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.servico, tinha = S.servicos.includes(id);
    mudar(() => { S.servicos = tinha ? S.servicos.filter(i => i !== id) : [...S.servicos, id]; });
    window.aviso(`${SERVICOS[id].nome} ${tinha ? 'removido da' : 'adicionado à'} proposta.`);
  }));
  $('orcar-kits').addEventListener('click', () => {
    mudar(() => { if (!inteiro(S.kits, 1, 9999)) { S.kits = calcular().qtd ? S.qtd : '1'; S.kitsManual = false; } });
    window.aviso('Kits incluídos na proposta. Escolha compra ou locação.');
    irPara('etapa-kits', S.modalidade ? 'm-' + S.modalidade : 'm-compra');
  });
  $('sugestao').querySelector('button').addEventListener('click', e => {
    const a = e.currentTarget.dataset.acao;
    if (a === 'pedido') irPara('pedido', 'nome');
    else { mudar(() => { S.plano = a; }); $('r-' + a).focus(); }
  });
  $('limpar').addEventListener('click', () => {
    mudar(() => { S = vazio(); });
    window.aviso('Proposta limpa.');
  });

  // ---------- Formulário e resumo ----------
  const REGRAS = {
    nome: v => v.split(/\s+/).filter(Boolean).length >= 2 ? '' : 'Informe nome e sobrenome.',
    empresa: v => v.length >= 2 ? '' : 'Informe o nome da empresa.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Informe um e-mail válido, como nome@empresa.com.br.',
    telefone: v => /^[\d\s()+.-]+$/.test(v) && v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 13 ? '' : 'Informe o telefone com DDD.',
    cargo: v => v.length >= 2 ? '' : 'Informe seu cargo.',
    lgpd: () => $('lgpd').checked ? '' : 'Marque a caixa para concordar com o uso dos dados.'
  };
  const valida = id => {
    const m = REGRAS[id]($(id).value.trim());
    $('e-' + id).textContent = m; $(id).setAttribute('aria-invalid', !!m);
    return !m;
  };
  const pedido = $('form-proposta');
  pedido.addEventListener('input', e => { const id = e.target.id; if (REGRAS[id] && $('e-' + id).textContent) valida(id); });

  // Devolve [mensagem, elemento a focar] para cada pendência da configuração
  function pendencias() {
    const c = calcular(), p = [];
    if (!c.personalizada && !S.plano) { $('e-plano').textContent = 'Escolha um plano.'; p.push(['escolha um plano', 'r-basico']); }
    if (c.qtd === null) { $('e-qtd').textContent = 'Informe um número inteiro de 1 a 9999.'; $('qtd').setAttribute('aria-invalid', true); p.push(['informe a quantidade de equipamentos', 'qtd']); }
    if (c.incompativel) p.push(['a quantidade de equipamentos passa do limite do plano', 'qtd']);
    if (S.kits !== '' && inteiro(S.kits, 0, 9999) === null) p.push(['corrija a quantidade de kits', 'kits-q']);
    if (c.kits && !S.modalidade) { $('e-modalidade').textContent = 'Escolha compra ou locação, ou use 0 kits.'; p.push(['escolha a modalidade dos kits', 'm-compra']); }
    if (S.modalidade && S.kits === '') { $('e-kits').textContent = 'Informe a quantidade de kits (0 para não incluir).'; p.push(['informe a quantidade de kits', 'kits-q']); }
    if (S.servicos.includes('treinamento') && inteiro(S.sessoes, 1, 99) === null) p.push(['informe o número de sessões', 'sessoes']);
    return p;
  }

  function montarTexto() {
    const c = calcular(), v = id => $(id).value.trim().replace(/\s+/g, ' ');
    const lista = (l, nada) => l.length ? l.map(([a, b]) => `  - ${a}${b ? ': ' + b : ''}`).join('\n') : `  - ${nada}`;
    return [
      'PROPOSTA COMERCIAL · INDUSENSE',
      `Preparada em ${new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`, '',
      'CONTATO', `  Nome: ${v('nome')}`, `  Empresa: ${v('empresa')}`, `  Cargo: ${v('cargo')}`, `  E-mail: ${v('email')}`, `  Telefone/WhatsApp: ${v('telefone')}`, '',
      'CONFIGURAÇÃO',
      `  Plano: ${c.personalizada ? 'Proposta personalizada' : c.plano.nome}`,
      `  Equipamentos monitorados: ${c.qtd}`,
      `  Modalidade dos sensores: ${c.kits ? MODALIDADE[S.modalidade] : 'Sem kits nesta proposta'}`,
      `  Quantidade de kits: ${c.kits}`,
      '  Serviços adicionais:', lista(S.servicos.map(i => [SERVICOS[i].nome + (i === 'treinamento' ? ` (${plural(+S.sessoes, 'sessão', 'sessões')})` : ''), '']), 'Nenhum'), '',
      `INVESTIMENTO MENSAL ESTIMADO: ${c.textoMensal}`, lista(c.mensal, 'Nenhum item'), '',
      `INVESTIMENTO INICIAL ESTIMADO: ${c.textoInicial}`, lista(c.inicial, 'Nenhum item'), '',
      'ITENS PENDENTES DE ORÇAMENTO', lista(c.orcamento.map(t => [t, '']), 'Nenhum'),
      c.orcamento.length ? '  O investimento final depende de orçamento.' : '', '',
      'Valores mensais e pagamentos únicos são apresentados separadamente. Preços iniciais, sujeitos à confirmação de escopo.',
      $('obs').value.trim() ? `\nOBSERVAÇÕES\n${$('obs').value.trim()}` : ''
    ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function voltarAoFormulario() { $('resultado').hidden = true; pedido.hidden = false; }
  $('editar').addEventListener('click', () => { voltarAoFormulario(); $('nome').focus(); });

  const link = (texto, href) => {
    const a = document.createElement('a'); a.className = 'btn canal'; a.textContent = texto; a.href = href;
    if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  };
  async function entregar(texto) {
    const canal = window.CANAL_COMERCIAL || {}, status = $('fim-status');
    document.querySelectorAll('.canal').forEach(a => a.remove());
    $('copiar').classList.toggle('sec', !!(canal.email || canal.whatsapp));
    const alternativas = [];
    if (canal.email) alternativas.push(link('Enviar por e-mail', `mailto:${canal.email}?subject=${encodeURIComponent('Proposta comercial · ' + $('empresa').value.trim())}&body=${encodeURIComponent(texto)}`));
    if (canal.whatsapp) alternativas.push(link('Enviar pelo WhatsApp', `https://wa.me/${canal.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`));
    const manual = () => alternativas.length
      ? `Ela ainda não foi enviada. Conclua o envio ${canal.email ? `para ${canal.email} ` : ''}por um dos botões abaixo.`
      : 'Ela ainda não foi enviada: o envio online não está disponível no momento. Copie ou baixe o resumo e encaminhe à equipe InduSense.';
    $('h-fim').textContent = 'Proposta preparada';
    if (canal.endpoint) {
      status.textContent = 'Enviando a solicitação…';
      try {
        const r = await fetch(canal.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ nome: $('nome').value.trim(), empresa: $('empresa').value.trim(), email: $('email').value.trim(), telefone: $('telefone').value.trim(), cargo: $('cargo').value.trim(), proposta: texto }) });
        if (!r.ok) throw new Error(r.status);
        $('h-fim').textContent = 'Solicitação enviada';
        status.textContent = 'Recebemos o resumo abaixo no canal comercial.';
        return;
      } catch (e) { status.textContent = 'Não foi possível enviar agora. ' + manual(); }
    } else status.textContent = manual();
    $('fim-acoes').prepend(...alternativas);
  }

  pedido.addEventListener('submit', e => {
    e.preventDefault();
    const conf = pendencias();
    const invalidos = Object.keys(REGRAS).filter(id => !valida(id));
    if (conf.length) {
      $('e-geral').textContent = 'Antes de solicitar: ' + conf.map(p => p[0]).join('; ') + '.';
      $(conf[0][1]).focus(); return;
    }
    $('e-geral').textContent = '';
    if (invalidos.length) { $(invalidos[0]).focus(); return; }
    const texto = montarTexto();
    $('fim-texto').textContent = texto;
    pedido.hidden = true; $('resultado').hidden = false; $('resultado').focus();
    entregar(texto);
  });

  $('copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('fim-texto').textContent); window.aviso('Resumo copiado.'); }
    catch (e) { // sem permissão de área de transferência: seleciona o texto para cópia manual
      const r = document.createRange(); r.selectNodeContents($('fim-texto'));
      getSelection().removeAllRanges(); getSelection().addRange(r); window.aviso('Texto selecionado. Use Ctrl+C para copiar.');
    }
  });
  $('baixar').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([$('fim-texto').textContent], { type: 'text/plain;charset=utf-8' }));
    a.download = 'proposta-indusense.txt'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  desenhar(false);
  salvar(calcular());
  // O painel "Sua proposta" do header aponta para #painel; reposiciona depois que a página monta
  if (location.hash && $(location.hash.slice(1))) requestAnimationFrame(() => $(location.hash.slice(1)).scrollIntoView());
})();
