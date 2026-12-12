export interface MaildoOptions { user?: string; password?: string }
export type MaildoMessage = {
  from?: string;
  to: string;
  subject: string;
  replyTo?: string;
} & ({ text: string; html?: string } | { text?: string; html: string });
export interface MaildoResult { messageId: string; status: 'accepted' }
export class MaildoError extends Error {
  readonly code: 'CONFIG'|'AUTH'|'REJECTED'|'SMTP'|'INVALID_ADDRESS'|'INVALID_SUBJECT'|'INVALID_BODY';
  constructor(code: MaildoError['code'], message: string);
}
export class Maildo {
  constructor(options?: MaildoOptions);
  readonly emails: { readonly send: (message: MaildoMessage) => Promise<MaildoResult> };
}
