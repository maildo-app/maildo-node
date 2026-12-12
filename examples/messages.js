// Supply the existing authentication service's short-lived code. Do not log it.
export function loginCode(to, code) {
  if (!/^\d{6}$/.test(String(code))) throw new Error('Expected a six-digit code');
  return {to, subject:'Seu código de acesso', text:'Use o código ' + code + ' para entrar. Se não foi você, ignore este e-mail.'};
}

export function resetPassword(to, resetUrl, trustedOrigin) {
  const url = new URL(resetUrl);
  if (url.protocol !== 'https:' || url.origin !== trustedOrigin || url.username || url.password)
    throw new Error('Unexpected reset link origin');
  return {to, subject:'Redefinir sua senha', text:'Use este link uma única vez para redefinir sua senha:\n' + url.href};
}

export function supportReceipt(to, replyTo, ticket) {
  if (!/^[A-Za-z0-9-]{1,32}$/.test(ticket)) throw new Error('Invalid ticket');
  return {to, replyTo, subject:'Recebemos seu chamado ' + ticket,
    text:'Nossa equipe recebeu sua solicitação. Responda a este e-mail para enviar mais informações.'};
}

function escapeHtml(value) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

// Use only with subscribers and a working unsubscribe endpoint.
export function newsletter(to, title, summary, unsubscribeUrl) {
  const url = new URL(unsubscribeUrl);
  if (url.protocol !== 'https:') throw new Error('Expected HTTPS');
  return {to, subject:title, text:summary+'\n\nCancelar inscrição: '+url.href,
    html:'<h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(summary)+'</p><a href="'+escapeHtml(url.href)+'">Cancelar inscrição</a>'};
}
