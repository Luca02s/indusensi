/* Backend opcional do formulário de contato (formato Cloudflare Workers).
   Recebe o POST do site, valida de novo e repassa ao destino privado. O sucesso só é devolvido
   quando o destino responde 2xx. Segredos vêm de variáveis de ambiente, nunca do código.

   Variáveis (ver .env.example):
     ORIGEM_PERMITIDA    origem(ns) do site, separadas por vírgula
     LEAD_WEBHOOK_URL    destino que guarda ou envia a solicitação (CRM, automação, serviço de e-mail próprio)
     LEAD_WEBHOOK_TOKEN  opcional; enviado como "Authorization: Bearer ..."
   Não registra dados pessoais em log. Não inclui limite de requisições: configure-o na hospedagem. */

const CAMPOS = { // nome: [obrigatório, tamanho máximo]
  nome: [true, 120], empresa: [true, 120], email: [true, 160], telefone: [true, 30],
  assunto: [true, 80], mensagem: [true, 3000], cargo: [false, 80], equipamentos: [false, 6], idEnvio: [false, 64]
};
const TAMANHO_MAXIMO = 20000;

export default {
  async fetch(request, env) {
    const origem = request.headers.get('Origin') || '';
    const permitidas = String(env.ORIGEM_PERMITIDA || '').split(',').map(o => o.trim().replace(/\/$/, '')).filter(Boolean);
    const liberada = permitidas.includes(origem);
    const responder = (status, corpo) => new Response(corpo ? JSON.stringify(corpo) : null, {
      status,
      headers: {
        ...(corpo ? { 'Content-Type': 'application/json; charset=utf-8' } : {}),
        ...(liberada ? { 'Access-Control-Allow-Origin': origem, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept' } : {}),
        Vary: 'Origin', 'Cache-Control': 'no-store'
      }
    });

    if (!permitidas.length || !env.LEAD_WEBHOOK_URL) return responder(503, { ok: false, erro: 'nao_configurado' });
    if (!liberada) return responder(403, { ok: false, erro: 'origem_nao_permitida' });
    if (request.method === 'OPTIONS') return responder(204);
    if (request.method !== 'POST') return responder(405, { ok: false, erro: 'metodo' });
    if (!(request.headers.get('Content-Type') || '').includes('application/json')) return responder(415, { ok: false, erro: 'formato' });

    let dados;
    try {
      const texto = await request.text();
      if (texto.length > TAMANHO_MAXIMO) return responder(413, { ok: false, erro: 'tamanho' });
      dados = JSON.parse(texto);
    } catch (e) { return responder(400, { ok: false, erro: 'json' }); }
    if (!dados || typeof dados !== 'object' || dados._gotcha) return responder(400, { ok: false, erro: 'recusado' });

    const limpo = {}, invalidos = [];
    for (const [campo, [obrigatorio, maximo]] of Object.entries(CAMPOS)) {
      const v = typeof dados[campo] === 'string' ? dados[campo].trim() : '';
      if ((obrigatorio && !v) || v.length > maximo) invalidos.push(campo);
      limpo[campo] = v;
    }
    if (limpo.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(limpo.email)) invalidos.push('email');
    const n = limpo.telefone.replace(/\D/g, '').length;
    if (limpo.telefone && (n < 10 || n > 13)) invalidos.push('telefone');
    if (dados.consentimento !== true) invalidos.push('consentimento');
    if (invalidos.length) return responder(422, { ok: false, erro: 'campos', campos: [...new Set(invalidos)] });

    try {
      const destino = await fetch(env.LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(limpo.idEnvio ? { 'Idempotency-Key': limpo.idEnvio } : {}),
          ...(env.LEAD_WEBHOOK_TOKEN ? { Authorization: `Bearer ${env.LEAD_WEBHOOK_TOKEN}` } : {})
        },
        body: JSON.stringify({ origem: 'site-indusense', recebidoEm: new Date().toISOString(), consentimento: true, ...limpo }),
        signal: AbortSignal.timeout(10000)
      });
      if (!destino.ok) return responder(502, { ok: false, erro: 'destino' });
    } catch (e) { return responder(502, { ok: false, erro: 'destino' }); }
    return responder(200, { ok: true });
  }
};
