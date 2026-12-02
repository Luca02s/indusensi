/* Formulário "Fale com a equipe": validação, envio ao serviço configurado em js/contato-config.js
   e estados de carregamento, sucesso e erro. O sucesso só aparece com confirmação do serviço. */
(function () {
  const f = document.getElementById('form-piloto');
  if (!f) return;
  const $ = id => document.getElementById(id);
  const cfg = window.CONTATO || {};
  const ENDPOINT = String(cfg.endpoint || '').trim();
  const TEMPO = cfg.tempoLimite > 0 ? cfg.tempoLimite : 15000;
  const botao = $('enviar-contato'), campos = $('campos-contato'), falha = $('falha-envio'), andamento = $('andamento');
  const ROTULO = botao.textContent;

  // Itens escolhidos em planos.html aparecem no resumo, na mensagem e no assunto
  let itens = [], sens = '';
  try { itens = JSON.parse(localStorage.getItem('is-proposta')) || []; sens = JSON.parse(localStorage.getItem('is-sensores')) || ''; } catch (e) {}
  if (Array.isArray(itens) && itens.length) {
    const resumo = itens.map(i => i.nome).join(', ') + (sens ? ' · Sensores: ' + sens : '');
    $('resumo').hidden = false;
    $('resumo-t').textContent = resumo;
    if (!$('mensagem').value) $('mensagem').value = 'Itens da proposta: ' + resumo;
    if (!$('assunto').value) $('assunto').value = 'Solicitar proposta comercial';
  }

  // ---------- Validação ----------
  const digitos = v => v.replace(/\D/g, '').length;
  const REGRAS = {
    nome: v => v.split(/\s+/).filter(Boolean).length >= 2 ? '' : 'Informe seu nome completo (nome e sobrenome).',
    empresa: v => v.length >= 2 ? '' : 'Informe o nome da empresa.',
    email: v => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(v) ? '' : 'Informe um e-mail válido, como nome@empresa.com.br.',
    telefone: v => /^[\d\s()+.-]+$/.test(v) && digitos(v) >= 10 && digitos(v) <= 13 ? '' : 'Informe o telefone ou WhatsApp com DDD.',
    equip: v => !v || /^[1-9]\d*$/.test(v) ? '' : 'Use um número inteiro maior que zero ou deixe em branco.',
    assunto: v => v ? '' : 'Selecione um assunto.',
    mensagem: v => v.length >= 10 ? '' : 'Escreva sua mensagem (pelo menos 10 caracteres).',
    lgpd: () => $('lgpd').checked ? '' : 'Marque a caixa para concordar com o uso dos dados.'
  };
  const valor = id => $(id).value.trim();
  function valida(id) {
    const msg = REGRAS[id](valor(id));
    $('e-' + id).textContent = msg;
    $(id).setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  const aoEditar = e => {
    const id = e.target.id;
    if (REGRAS[id] && $('e-' + id).textContent) valida(id);
    falha.hidden = true;
  };
  f.addEventListener('input', aoEditar);
  f.addEventListener('change', aoEditar);

  // ---------- Envio ----------
  const MENSAGENS = {
    semServico: 'O envio online ainda não está disponível. Sua mensagem não foi enviada; os dados continuam preenchidos.',
    offline: 'Você está sem conexão com a internet. Sua mensagem não foi enviada. Reconecte e tente novamente.',
    conexao: 'Não foi possível conectar ao serviço de envio. Verifique sua internet e tente novamente.',
    tempo: 'O serviço demorou demais para responder e não confirmou o recebimento. Tente novamente em instantes.',
    muitas: 'Houve muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.',
    recusado: 'O serviço não aceitou os dados. Revise os campos e tente novamente.',
    servidor: 'O serviço de envio está com problema no momento. Tente novamente mais tarde.',
    semConfirmacao: 'O serviço não confirmou o recebimento. Tente novamente em instantes.'
  };
  let enviando = false, idEnvio = '', assinatura = '';
  const novoId = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

  function carregando(sim) {
    enviando = sim;
    if (sim) botao.focus(); // o botão fica fora do fieldset e continua focado durante o envio
    campos.disabled = sim;
    f.setAttribute('aria-busy', sim);
    botao.setAttribute('aria-disabled', sim);
    if (sim) botao.setAttribute('aria-busy', 'true'); else botao.removeAttribute('aria-busy');
    botao.textContent = sim ? 'Enviando…' : ROTULO;
    andamento.textContent = sim ? 'Enviando sua solicitação. Aguarde a confirmação.' : '';
  }
  function erro(tipo) {
    falha.textContent = MENSAGENS[tipo];
    falha.hidden = false;
    botao.textContent = 'Tentar novamente';
    falha.scrollIntoView({ block: 'nearest' });
  }

  async function enviar(dados) {
    const controle = new AbortController(), relogio = setTimeout(() => controle.abort(), TEMPO);
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(dados), signal: controle.signal });
      const corpo = await r.json().catch(e => { if (e.name === 'AbortError') throw e; return null; });
      // Confirmação = status 2xx E resposta JSON com ok:true (ou success:true)
      if (r.ok && corpo && (corpo.ok === true || corpo.success === true)) return '';
      if (r.status === 429) return 'muitas';
      if (r.status === 400 || r.status === 422) return 'recusado';
      return r.status >= 500 ? 'servidor' : 'semConfirmacao';
    } catch (e) {
      return e.name === 'AbortError' ? 'tempo' : 'conexao';
    } finally { clearTimeout(relogio); }
  }

  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (enviando) return; // impede envio duplicado (clique repetido ou Enter)
    falha.hidden = true;
    const invalidos = Object.keys(REGRAS).filter(id => !valida(id));
    if (invalidos.length) { // foco no primeiro campo com erro, no centro da tela (fora do header fixo)
      const campo = $(invalidos[0]); campo.focus({ preventScroll: true }); campo.scrollIntoView({ block: 'center' }); return;
    }
    if (!ENDPOINT) return erro('semServico');
    if (navigator.onLine === false) return erro('offline');

    const dados = {};
    for (const id of ['nome', 'empresa', 'email', 'telefone', 'cargo', 'assunto', 'mensagem']) dados[id] = valor(id);
    dados.equipamentos = valor('equip');
    dados.consentimento = true;
    dados._gotcha = $('gotcha').value; // campo-isca contra robôs
    // Mesmo conteúdo = mesmo identificador, para o serviço reconhecer uma nova tentativa
    const atual = JSON.stringify(dados);
    if (atual !== assinatura) { assinatura = atual; idEnvio = novoId(); }
    dados.idEnvio = idEnvio;

    carregando(true);
    const problema = await enviar(dados);
    carregando(false);
    if (problema) { erro(problema); botao.focus(); return; }

    assinatura = idEnvio = '';
    $('ok-t').textContent = `Obrigado, ${dados.nome}. O recebimento da sua solicitação sobre “${dados.assunto}” foi confirmado. Contato informado: ${dados.email} · ${dados.telefone}.`;
    f.reset();
    f.hidden = true; $('ok').hidden = false; $('ok').focus();
  });

  $('nova').addEventListener('click', () => {
    $('ok').hidden = true; f.hidden = false;
    Object.keys(REGRAS).forEach(id => { $(id).removeAttribute('aria-invalid'); $('e-' + id).textContent = ''; });
    $('nome').focus();
  });
  botao.disabled = false; // só habilita quando o envio por script está pronto
})();
