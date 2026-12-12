# Como enviar e-mails com Maildo em Node.js

O SDK usa SMTP com TLS em mail.maildo.com.br, porta 465. Você pode enviar pelo endereço de login e receber as respostas em uma caixa de suporte do mesmo domínio.

1. [Crie a conta](https://app.maildo.com.br/app/register), valide o domínio e ative uma caixa postal.
2. Em [Integrações](https://app.maildo.com.br/app/integrations), selecione a caixa, clique em **Nova credencial**, aguarde a ativação e use **Revelar senha**. Guarde o usuário em MAILDO_SMTP_USER e a senha de aplicação em MAILDO_SMTP_PASSWORD. Mantenha essas variáveis no servidor.
3. Use Node.js 20 ou superior. Na raiz do SDK, rode `npm ci`, `npm test` e `npm pack`. Copie o arquivo gerado para o projeto e instale com `npm install ./maildo-node-1.0.0.tgz`.
4. Defina MAILDO_REPLY_TO com a caixa da equipe. Ao confirmar um chamado, use o e-mail validado pelo seu sistema.

```js
import { Maildo } from 'maildo-node';

export function confirmarChamado(emailDoCliente) {
  return new Maildo().emails.send({
    to: emailDoCliente,
    replyTo: process.env.MAILDO_REPLY_TO,
    subject: 'Recebemos seu chamado',
    text: 'Nossa equipe recebeu sua mensagem. Responda aqui para complementar o pedido.'
  });
}
```

O resultado `accepted` indica que o servidor aceitou a mensagem para envio. A entrega ainda pode falhar. Em caso de dúvida, consulte o histórico antes de tentar de novo.

Use os [modelos de login, recuperação, suporte e informativo](../examples/messages.js). O seu serviço de autenticação deve gerar e validar os códigos e links. Respeite consentimento, descadastro e bloqueios nos informativos. Para ler respostas, use o [webmail](https://app.maildo.com.br/app/webmail) ou o [MCP](https://maildo.com.br/#mcp) com uma caixa autorizada separadamente.
