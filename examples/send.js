import {Maildo} from 'maildo-node';
import {supportReceipt} from './messages.js';

const {MAILDO_TEST_TO: to, MAILDO_REPLY_TO: replyTo} = process.env;
if (!to || !replyTo) throw new Error('Set MAILDO_TEST_TO and MAILDO_REPLY_TO');
const email = supportReceipt(to,replyTo,'DEMO-01');
if (process.argv.includes('--send')) {
  const result = await new Maildo().emails.send(email);
  console.log(result.status, result.messageId);
} else console.log('Preview only:', email.subject, email.text);
