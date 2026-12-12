import nodemailer from 'nodemailer';

export class MaildoError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'MaildoError';
    this.code = code;
  }
}

function address(value, field) {
  // A single bare address per field keeps each envelope private and predictable.
  if (typeof value !== 'string' || value.length > 254 ||
      !/^[a-z0-9_+'%=-]+(?:\.[a-z0-9_+'%=-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value) ||
      value.indexOf('@') > 64) {
    throw new MaildoError('INVALID_ADDRESS', 'Expected one email address in ' + field + '.');
  }
  return value;
}

function body(value, field) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !value.trim())
    throw new MaildoError('INVALID_BODY', 'Expected a non-empty string in ' + field + '.');
  return value;
}

export class Maildo {
  constructor({user = process.env.MAILDO_SMTP_USER, password = process.env.MAILDO_SMTP_PASSWORD} = {}) {
    if (!user || typeof password !== 'string' || !password.trim() || /[\r\n\0]/.test(password))
      throw new MaildoError('CONFIG', 'Set MAILDO_SMTP_USER and MAILDO_SMTP_PASSWORD on the server.');
    const sender = address(user, 'user');
    const transport = nodemailer.createTransport({
      host: 'mail.maildo.com.br', port: 465, secure: true,
      auth: {user: sender, pass: password},
      tls: {minVersion:'TLSv1.2', rejectUnauthorized:true},
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 30000,
      disableFileAccess: true, disableUrlAccess: true
    });
    this.emails = Object.freeze({
      async send({from = sender, to, subject, text, html, replyTo} = {}) {
        if (address(from,'from').toLowerCase() !== sender.toLowerCase())
          throw new MaildoError('INVALID_ADDRESS', 'Use the authenticated mailbox as the sender.');
        const recipient = address(to,'to');
        if (replyTo !== undefined) address(replyTo,'replyTo');
        if (typeof subject !== 'string' || !subject.trim() || /[\r\n\0]/.test(subject) || subject.length > 500)
          throw new MaildoError('INVALID_SUBJECT','Provide a single-line subject of 1 to 500 characters.');
        const message = {from: sender, to: recipient, subject, replyTo, text:body(text,'text'), html:body(html,'html')};
        if (!message.text && !message.html)
          throw new MaildoError('INVALID_BODY','Provide text or html.');
        try {
          const info = await transport.sendMail(message);
          if (!info.accepted?.length) throw new MaildoError('REJECTED','Recipient was not accepted.');
          return {messageId:info.messageId, status:'accepted'};
        } catch (error) {
          if (error instanceof MaildoError) throw error;
          if (error?.code === 'EAUTH')
            throw new MaildoError('AUTH','Check the application SMTP credentials.');
          if (error?.code === 'EENVELOPE' || error?.responseCode >= 500)
            throw new MaildoError('REJECTED','Maildo rejected the submission.');
          throw new MaildoError('SMTP','Could not confirm acceptance. Check the submission before retrying.');
        }
      }
    });
  }
}
