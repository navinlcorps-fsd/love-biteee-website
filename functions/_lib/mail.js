import { fetchT, esc } from './util.js';
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
// Sends through Resend. Returns false (and logs nothing sensitive) if no key is configured.
export async function sendMail(env, { to, subject, html, pdf, filename }) {
  if (!env.RESEND_API_KEY) return false;
  const body = { from: env.MAIL_FROM || 'Love biteee <plans@example.com>', to: [to], subject, html };
  if (pdf) body.attachments = [{ filename: filename || 'love-biteee-plan.pdf', content: b64(pdf) }];
  const r = await fetchT('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) }, 15000);
  return r.ok;
}
const wrap = body => `<div style="font-family:Arial,sans-serif;max-width:520px;color:#26201C">${body}<p style="color:#555;font-size:13px">General nutrition guidance, not medical advice. Love biteee, Love &amp; Health in Every Bite.</p></div>`;
const btn = (url, label) => url ? `<p><a href="${esc(url)}" style="display:inline-block;background:#8B1A40;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${label}</a></p>` : '';
// Sent as soon as a payment is confirmed, so the customer knows it worked.
export const paidEmail = (name, med, siteUrl) => wrap(`<h2>Thank you, ${esc(name)}. We have your payment.</h2><p>Your plan is now with our team. ${med ? 'A doctor and our team review it before it is sent, which takes 24 to 48 hours.' : 'Our team reviews it before it is sent, which takes 6 to 12 hours.'}</p><p>We will email you the moment it is ready. You can also sign in to your account to see its status.</p>${btn(siteUrl && siteUrl + '/account.html', 'Open my account')}<p>If something is not right with your plan, report it from your account within 7 days and we will change it, free.</p>`);
export const changePaidEmail = (name, siteUrl) => wrap(`<h2>Thank you, ${esc(name)}. We have your payment.</h2><p>Your change request is with our team. We will update your plan and email you when it is ready.</p>${btn(siteUrl && siteUrl + '/account.html', 'Open my account')}`);
export const holdEmail = (name, note, siteUrl) => wrap(`<h2>An update on your plan, ${esc(name)}</h2><p>Our team could not finish your plan as it stands.${note ? ' Note from the team: ' + esc(note) : ''}</p><p>We will contact you about the next step. You do not need to pay again, and if we cannot deliver your plan we will refund you in full.</p>${btn(siteUrl && siteUrl + '/account.html', 'Open my account')}`);
export const planEmail = (name, reviewed, siteUrl) => `<div style="font-family:Arial,sans-serif;max-width:520px"><h2>Your Love biteee plan is ready, ${esc(name)}</h2><p>Your personal diet plan is attached as a PDF.${reviewed ? ' A dietitian reviewed it before sending.' : ''}</p>${btn(siteUrl && siteUrl + '/account.html', 'Open my account')}<p style="color:#555;font-size:13px">General nutrition guidance, not medical advice. You can ask us to delete your data any time at our data requests page.</p></div>`;
