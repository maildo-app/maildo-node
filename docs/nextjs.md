# Send login emails from a Next.js app

1. Follow the [SDK setup](../README.md). Install the server-only marker with `npm install server-only` if needed. Set MAILDO_SMTP_USER and MAILDO_SMTP_PASSWORD in server secrets. Avoid the NEXT_PUBLIC_ prefix.
2. Copy [nextjs.ts](../examples/nextjs.ts) to lib/maildo.ts. Use the Node.js runtime in the route segment that calls it. The hosting environment must allow outbound TCP on port 465.
3. In your existing auth workflow, apply rate limits, look up the account and generate a short-lived single-use code. Call `await sendLoginCode(account.email, code)` only for the intended account. Keep public responses uniform to avoid revealing whether an account exists.
4. Test with a mocked mailer. Before a live test, verify the recipient, sender, subject and text. Configure replyTo with a working support mailbox when human replies are needed.

Keep mail submission in a server module. Avoid accepting arbitrary sender, recipient or message body in public routes. An SMTP credential can send mail but cannot read replies.
