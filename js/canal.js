/* Canal comercial da InduSense: preencha para habilitar o envio das propostas (usado por js/planos.js).
   Deixe vazio o que não existir. Com tudo vazio, o site apenas prepara o resumo e informa que nada foi enviado.

   endpoint  URL que recebe um POST em JSON (serviço de formulários ou API própria). Só conta como
             enviado quando a resposta for de sucesso (HTTP 2xx).
   email     endereço comercial; o site abre o programa de e-mail com o resumo preenchido.
   whatsapp  somente números, com país e DDD (formato 55DDNÚMERO); abre a conversa com o resumo. */
window.CANAL_COMERCIAL = { endpoint: '', email: '', whatsapp: '' };
