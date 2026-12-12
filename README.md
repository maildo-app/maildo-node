# Maildo for Node.js

Send transactional email from a Node.js or Next.js backend and receive replies in a real [Maildo](https://maildo.com.br/) inbox on the same domain. The SDK submits mail via SMTP over TLS on port 465. It has no access to your inbox.

[Português](docs/pt-BR.md) · [Next.js](docs/nextjs.md) · [Agent skill](skills/maildo/SKILL.md) · [Templates](examples/messages.js)

## Quick start

Use Node.js 20 or newer and a verified domain. In [Maildo Integrations](https://app.maildo.com.br/app/integrations), choose an active mailbox and create an application SMTP credential. Wait for activation, then reveal the password once. Use the username shown in the panel as MAILDO_SMTP_USER. Store the application password in MAILDO_SMTP_PASSWORD in your server's secret manager.

From a checkout of this repository, run:

```sh
npm ci
npm test
npm pack
```

Install the resulting archive in your app, adjusting the path:

```sh
npm install ./maildo-node-1.0.0.tgz
```

For a welcome email that customers can reply to, set MAILDO_REPLY_TO to a working support mailbox. Call this only from your server after validating the recipient.

```js
import { Maildo } from 'maildo-node';

export async function sendWelcome(customerEmail) {
  const maildo = new Maildo();
  return maildo.emails.send({
    to: customerEmail,
    replyTo: process.env.MAILDO_REPLY_TO,
    subject: 'Welcome to your account',
    text: 'Your account is ready. Reply here if you need help.',
    html: '<p>Your account is ready. Reply here if you need help.</p>'
  });
}
```

## API

- `new Maildo()` reads the server environment. You can also pass `{ user, password }` from a secret manager.
- `emails.send({ to, subject, text?, html?, from?, replyTo? })` takes one bare email address per field. Provide text, HTML or both. The sender defaults to the authenticated mailbox and must match it. Escape untrusted input in HTML.
- The returned `{ messageId, status: 'accepted' }` confirms SMTP acceptance. Delivery can still fail. Check the outcome before retrying an ambiguous timeout to avoid duplicate messages.
- Catch `MaildoError` and handle `code`. Check credentials for CONFIG or AUTH, correct invalid input for INVALID_ADDRESS, INVALID_BODY or INVALID_SUBJECT, review rejected submissions for REJECTED and investigate uncertain transport outcomes for SMTP. Never log credentials, login codes or reset tokens.

## Examples

Use [login codes, password reset links, support tickets and newsletters](examples/messages.js) with a server-side auth flow. Your application must generate, expire, rate-limit and validate single-use credentials. Check subscriber consent and suppression lists before sending newsletters.

Preview a support ticket confirmation locally:

```sh
MAILDO_TEST_TO=example@example.org MAILDO_REPLY_TO=support@example.org node examples/send.js
```

A real test requires valid SMTP credentials, addresses under your control and the explicit `--send` flag. No messages are sent by the unit tests.

## Inbox access and AI agents

For support, create a mailbox such as support@yourdomain.com and set it as replyTo. Read replies in [Maildo Webmail](https://app.maildo.com.br/app/webmail) or via IMAP. The [Maildo MCP connector](https://maildo.com.br/#mcp) can work with an explicitly authorized mailbox in a compatible local AI client. Keep its credentials separate from app SMTP credentials.

For an agent that supports SKILL.md, copy the skills/maildo directory into its skills folder. In Codex use ~/.agents/skills/maildo, then reopen your session. The skill helps implement server-side email flows without sending any messages by default.
