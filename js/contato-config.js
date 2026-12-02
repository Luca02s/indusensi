/* Recebimento das solicitações do formulário de contato (usado só por contato.html).
   endpoint     URL pública que recebe o POST em JSON: um serviço de formulários ou o backend da pasta /backend.
                Vazio = nada é enviado, e o visitante é avisado disso.
   tempoLimite  espera máxima pela resposta, em milissegundos.
   NÃO coloque senhas, tokens ou chaves privadas aqui: tudo neste arquivo é visível para qualquer visitante.
   O que o serviço precisa responder está em docs/configurar-formulario.md. */
window.CONTATO = { endpoint: '', tempoLimite: 15000 };
