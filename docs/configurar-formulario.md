# Como conectar o formulário de contato

Enquanto `endpoint` estiver vazio em `js/contato-config.js`, nada é enviado e o visitante vê um aviso.

## O que o serviço precisa fazer

- Aceitar `POST` com corpo JSON, vindo do endereço do site (CORS liberado).
- Responder com status **2xx** e JSON contendo `"ok": true` (ou `"success": true`) **somente** quando receber a solicitação.
- Qualquer outra resposta é mostrada como erro.

Campos enviados: `nome`, `empresa`, `email`, `telefone`, `cargo`, `assunto`, `mensagem`, `equipamentos`, `consentimento`, `idEnvio` e `_gotcha` (campo-isca, deve chegar vazio).

## Opção A: serviço de formulários (sem backend)

1. Crie uma conta em um serviço que aceite o formato acima e cadastre o e-mail que vai receber as solicitações.
2. Copie a URL pública do formulário para `endpoint` em `js/contato-config.js`.
3. Publique o site e envie um teste. Se a mensagem chegar mas o site mostrar erro, o serviço responde em outro formato: ajuste a linha de confirmação em `js/formulario.js`.

Serviços que exigem chave **privada** não podem ser usados assim: use a opção B.

## Opção B: backend próprio (pasta `backend/`)

O código segue o formato do Cloudflare Workers e repassa cada solicitação a um destino privado (CRM, automação ou serviço de e-mail seu). O destino precisa responder 2xx apenas depois de guardar ou enviar a mensagem.

```
cd backend
npx wrangler login
npx wrangler secret put ORIGEM_PERMITIDA     # ex. de formato: https://usuario.github.io (sem caminho)
npx wrangler secret put LEAD_WEBHOOK_URL
npx wrangler secret put LEAD_WEBHOOK_TOKEN   # só se o destino exigir
npx wrangler deploy
```

Depois, copie a URL publicada para `endpoint` em `js/contato-config.js`.

Para outra hospedagem, adapte a função `fetch(request, env)` de `worker.mjs`.

## Antes de divulgar

- Envie um teste real e confirme que ele chegou.
- Ative proteção contra abuso (limite de requisições ou verificação anti-robô) no serviço ou na hospedagem.
- Informe aos visitantes quem recebe os dados e como pedir a exclusão (LGPD).
- Não grave chaves privadas em arquivos do site nem no repositório.

O configurador da página Planos tem configuração própria (`js/canal.js`) e não é afetado por este arquivo.
