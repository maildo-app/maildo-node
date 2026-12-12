import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import {Maildo,MaildoError} from 'maildo-node';
import {loginCode,resetPassword,supportReceipt,newsletter} from '../examples/messages.js';
const options = {user:'login@example.org',password:'unit-test-only'};
const to='test+one@example.net';
const msg=loginCode(to,'012345');
test('authenticated SMTP over TLS, explicit fields and support replies',async t=>{
  const sendMail=t.mock.fn(async()=>({messageId:'<1>',accepted:[to]}));
  const make=t.mock.method(nodemailer,'createTransport',()=>({sendMail}));
  const md=new Maildo(options);
  const config=make.mock.calls[0].arguments[0];
  assert.equal(config.host,'mail.maildo.com.br');
  assert.equal(config.port,465);
  assert.ok(config.secure && config.tls.rejectUnauthorized && config.disableFileAccess && config.disableUrlAccess);
  const receipt=supportReceipt(to,'support@example.org','abc-1');
  assert.deepEqual(await md.emails.send({...receipt,bcc:'other@example.net'}),{messageId:'<1>',status:'accepted'});
  const sent=sendMail.mock.calls[0].arguments[0];
  assert.equal(sent.from,options.user);
  assert.equal(sent.replyTo,receipt.replyTo);
  assert.equal(sent.bcc,undefined);
  assert.equal(JSON.stringify(md).includes(options.password),false);
});
test('invalid configuration and invalid messages do not send',async t=>{
  assert.throws(()=>new Maildo({user:'',password:''}),MaildoError);
  const sendMail=t.mock.fn();
  t.mock.method(nodemailer,'createTransport',()=>({sendMail}));
  const md=new Maildo(options);
  for (const fields of [{to:'a@example.org,b@example.org'},{subject:'x\r\nBCC: x'},{text:undefined},{html:{path:'file'}},{from:'else@example.org'},{replyTo:'invalid'}])
    await assert.rejects(md.emails.send({...msg,...fields}),MaildoError);
  assert.equal(sendMail.mock.callCount(),0);
});
test('transport errors are redacted and never retried',async t=>{
  const sendMail=t.mock.fn(async()=>{throw Object.assign(new Error(options.password),{code:'EAUTH'})});
  t.mock.method(nodemailer,'createTransport',()=>({sendMail}));
  await assert.rejects(new Maildo(options).emails.send(msg),e=>e.code==='AUTH'&&!e.message.includes(options.password));
  assert.equal(sendMail.mock.callCount(),1);
});
test('templates preserve leading zeroes, escape user text and restrict reset links',()=>{
  assert.match(msg.text,/012345/);
  assert.throws(()=>resetPassword(to,'https://wrong.example','https://app.example'));
  assert.match(resetPassword(to,'https://app.example/reset','https://app.example').text,/reset/);
  assert.match(newsletter(to,'Title','<b>','https://example.com/out').html,/&lt;b&gt;/);
});
