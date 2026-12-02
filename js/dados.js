/* Dados de exemplo do InduSense e regras de status.
   Nenhum valor aqui vem de sensor real. O estado (equipamentos, alertas, histórico) é guardado no localStorage
   e pode ser restaurado pelo botão "Restaurar dados de exemplo" na Visão geral. */

const CHAVE_ESTADO = 'is-estado';

// Limites padrão: [atenção, crítico]. t = temperatura (°C); v = vibração (mm/s)
const LIM = { t: [70, 85], v: [4.5, 7.1] };

// Classe de cada status (ponto colorido definido em base.css, sempre acompanhado do texto)
const CLS = { Normal: 'ok', Atenção: 'at', Crítico: 'cr', Offline: 'of' };

// Perfil escolhido em entrar.html (acesso por perfil, sem autenticação)
const PERFIL = (() => { try { return localStorage.getItem('is-perfil'); } catch (e) { return null; } })();
// RBAC: ações permitidas por perfil. TODA operação que altera dados chama exige(). Atenção: roda no navegador;
// sem servidor próprio isso NÃO é segurança real (veja README). O servidor precisa repetir esta checagem.
const PODE = {
  gestor: ['equip.criar', 'equip.editar', 'equip.remover', 'limites.editar', 'relatorios', 'usuarios'],
  tecnico: ['alerta.atender', 'alerta.obs', 'alerta.diagnosticar', 'alerta.resolver']
};
const pode = a => (PODE[PERFIL] || []).includes(a);
function exige(a) { if (!pode(a)) throw new Error('Permissão negada para o perfil ' + (PERFIL || 'sem perfil') + ': ' + a); }
const NOME = { gestor: 'Marina Albuquerque', tecnico: 'Carlos Souza' }[PERFIL] || 'Visitante';

// Estado inicial: 6 equipamentos, 4 alertas e eventos de histórico (horários relativos a "agora")
function padrao() {
  const h = horas => new Date(Date.now() - horas * 36e5).toISOString();
  const lim = () => JSON.parse(JSON.stringify(LIM));
  const ETE = 'ETE MBR do prédio EHAC', CASA = 'Casa de bombas', CA = 'Centro Administrativo';
  return {
    eq: [
      { id: 'MB-01', nome: 'Motobomba 01', local: ETE, crit: 'Alta', t: 58, v: 2.8, lim: lim() },
      { id: 'MB-02', nome: 'Motobomba 02', local: ETE, crit: 'Alta', t: 74, v: 4.8, lim: lim() }, // em Atenção
      { id: 'MB-03', nome: 'Motobomba 03 (reserva)', local: CASA, crit: 'Média', t: 45, v: 1.9, lim: lim() },
      { id: 'IF-01', nome: 'Inversor de frequência 01', local: ETE, crit: 'Média', t: 52, v: 1.2, lim: lim() },
      { id: 'IF-02', nome: 'Inversor de frequência 02', local: CASA, crit: 'Alta', t: null, v: null, off: true, lim: lim() }, // offline
      { id: 'PA-01', nome: 'Painel de automação 01', local: CA, crit: 'Baixa', t: 41, v: 0.5, lim: lim() }
    ],
    alertas: [
      { id: 'AL-1004', eq: 'MB-02', nivel: 'Atenção', est: 'Aguardando atendimento', obs: [], hist: [], h: h(1), msg: 'Vibração de 4,8 mm/s acima do limite de atenção de 4,5 mm/s' },
      { id: 'AL-1003', eq: 'MB-02', nivel: 'Atenção', est: 'Aguardando atendimento', obs: [], h: h(1), msg: 'Temperatura de 74 °C acima do limite de atenção de 70 °C' },
      { id: 'AL-1002', eq: 'IF-02', nivel: 'Atenção', est: 'Em atendimento', obs: ['Carlos Souza: verificar a alimentação do sensor'], h: h(5), msg: 'Equipamento sem sinal (offline)' },
      { id: 'AL-1001', eq: 'MB-01', nivel: 'Atenção', est: 'Resolvido', obs: [], h: h(27), msg: 'Temperatura de 71 °C acima do limite de atenção de 70 °C' }
    ],
    eventos: [
      { h: h(1), a: 'Sistema', eq: 'MB-02', t: 'Alerta AL-1004 gerado: vibração acima do limite de atenção' },
      { h: h(1), a: 'Sistema', eq: 'MB-02', t: 'Alerta AL-1003 gerado: temperatura acima do limite de atenção' },
      { h: h(4), a: 'Carlos Souza', eq: 'IF-02', t: 'Observação em AL-1002: verificar a alimentação do sensor' },
      { h: h(4.5), a: 'Carlos Souza', eq: 'IF-02', t: 'Alerta AL-1002 reconhecido' },
      { h: h(5), a: 'Sistema', eq: 'IF-02', t: 'Alerta AL-1002 gerado: equipamento sem sinal' },
      { h: h(26), a: 'Marina Albuquerque', eq: 'MB-01', t: 'Alerta AL-1001 encerrado' },
      { h: h(48), a: 'Marina Albuquerque', eq: '', t: 'Limites padrão aplicados aos equipamentos' }
    ]
  };
}

// Carrega o estado salvo (ou o padrão, se não houver ou se estiver corrompido)
function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_ESTADO));
    if (s && Array.isArray(s.eq) && Array.isArray(s.alertas) && Array.isArray(s.eventos)) {
      const M = { Aberto: 'Aguardando atendimento', Reconhecido: 'Em atendimento', Encerrado: 'Resolvido' };   // migra estados antigos
      s.alertas.forEach(a => { a.est = M[a.est] || a.est; a.hist = a.hist || []; a.obs = a.obs || []; });
      return s;
    }
  } catch (e) { /* localStorage indisponível ou JSON inválido: usa o padrão */ }
  return padrao();
}
const S = carregar();

function salvar() { try { localStorage.setItem(CHAVE_ESTADO, JSON.stringify(S)); } catch (e) {} }

// Volta aos dados de exemplo originais (mantém o objeto S, que é compartilhado)
function restaurar() {
  const p = padrao();
  S.eq = p.eq; S.alertas = p.alertas; S.eventos = p.eventos;
  salvar();
}

// Status calculado comparando a leitura com os limites do equipamento
const COM = e => e.off ? 'Sem comunicação' : 'Comunicando';
function status(e) {
  if (e.off) return 'Offline';
  if (e.t >= e.lim.t[1] || e.v >= e.lim.v[1]) return 'Crítico';
  if (e.t > e.lim.t[0] || e.v > e.lim.v[0]) return 'Atenção';
  return 'Normal';
}

// Histórico de exemplo das últimas 24 h (uma leitura por hora, a última é "agora").
// Estável até 5 h atrás e sobe até o valor atual: para MB-02 o limite de atenção é cruzado há 1 h, como nos alertas.
function serie(atual) {
  const n = 24, r = 5, base = atual * 0.84;
  return Array.from({ length: n }, (_, i) => {
    const k = (i - (n - 1 - r)) / r;                                  // 0 antes da subida, 1 na leitura atual
    if (k > 0) return +(base + (atual - base) * k).toFixed(1);
    return +(base * (1 + 0.02 * Math.sin(i * 1.7 + atual))).toFixed(1);   // ruído pequeno e sempre igual
  });
}

// Registra uma ação no histórico com usuário e data/hora
function reg(texto, eq) {
  S.eventos.unshift({ h: new Date().toISOString(), a: NOME, eq: eq || '', t: texto });
}
