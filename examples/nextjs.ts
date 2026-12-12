// lib/maildo.ts — call after your own rate-limited authentication flow creates a code.
import 'server-only';
import {Maildo} from 'maildo-node';

export async function sendLoginCode(verifiedRecipient: string, code: string) {
  if (!/^\d{6}$/.test(code)) throw new Error('Invalid login code');
  return new Maildo().emails.send({
    to: verifiedRecipient,
    subject: 'Seu código de acesso',
    text: 'Use o código ' + code + ' para entrar. Se não foi você, ignore este e-mail.'
  });
}
