// 2026-12-26 아델라인: 홈페이지 문의 양식 → Namecheap Private Email(kj2107@thekjt.com)로 발송
// 비밀번호는 Cloudflare Pages 설정의 비밀 값 SMTP_PASS에만 저장됨(코드에 없음)
import { connect } from 'cloudflare:sockets';

const SMTP_HOST = 'mail.privateemail.com';
const SMTP_PORT = 465;
const MAILBOX = 'kj2107@thekjt.com';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

const b64 = (text) => {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const header = (text) => `=?UTF-8?B?${b64(text)}?=`;
const wrap = (s) => s.replace(/.{1,76}/g, '$&\r\n');
const clean = (v, max) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);
const oneLine = (v, max) => clean(v, max).replace(/\n+/g, ' ');

async function smtpSend({ password, subject, text, replyTo }) {
  const socket = connect({ hostname: SMTP_HOST, port: SMTP_PORT }, { secureTransport: 'on', allowHalfOpen: false });
  const reader = socket.readable.getReader();
  const writer = socket.writable.getWriter();
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  let buffer = '';
  const readReply = async () => {
    for (;;) {
      const lines = buffer.split('\r\n');
      for (let i = 0; i < lines.length - 1; i++) {
        if (/^\d{3} /.test(lines[i])) {
          const code = Number(lines[i].slice(0, 3));
          buffer = lines.slice(i + 1).join('\r\n');
          return { code, line: lines[i] };
        }
      }
      const { value, done } = await reader.read();
      if (done) throw new Error('SMTP connection closed');
      buffer += dec.decode(value, { stream: true });
    }
  };
  const cmd = async (line, expect) => {
    if (line !== null) await writer.write(enc.encode(line + '\r\n'));
    const r = await readReply();
    if (!expect.includes(r.code)) throw new Error(`SMTP ${r.line}`);
    return r;
  };
  try {
    await cmd(null, [220]);
    await cmd('EHLO thekjt.com', [250]);
    await cmd('AUTH LOGIN', [334]);
    await cmd(b64(MAILBOX), [334]);
    await cmd(b64(password), [235]);
    await cmd(`MAIL FROM:<${MAILBOX}>`, [250]);
    await cmd(`RCPT TO:<${MAILBOX}>`, [250, 251]);
    await cmd('DATA', [354]);
    const headers = [
      `From: ${header('더케이제이티 홈페이지')} <${MAILBOX}>`,
      `To: <${MAILBOX}>`,
      replyTo ? `Reply-To: <${replyTo}>` : null,
      `Subject: ${header(subject)}`,
      `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
      `Message-ID: <${crypto.randomUUID()}@thekjt.com>`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64'
    ].filter(Boolean).join('\r\n');
    const body = wrap(b64(text.replace(/\n/g, '\r\n')));
    await cmd(`${headers}\r\n\r\n${body}.`, [250]);
    await writer.write(enc.encode('QUIT\r\n')).catch(() => {});
  } finally {
    try { await socket.close(); } catch {}
  }
}

export async function onRequestPost({ request, env }) {
  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  if (clean(data.website, 200)) return json({ ok: true }); // 자동 광고 글 걸러 내기
  const name = oneLine(data.name, 100);
  const reply = oneLine(data.reply, 120);
  const message = clean(data.message, 1000);
  if (!name || !reply || !message || data.consent !== true) return json({ ok: false, error: 'missing' }, 400);
  if (!env.SMTP_PASS) return json({ ok: false, error: 'not_configured' }, 500);

  const service = oneLine(data.service, 120) || '서비스 선택 / 함께 상담';
  const lines = [
    '더케이제이티 홈페이지 프로젝트 문의',
    '',
    `성함·소속: ${name}`,
    `회신 연락처: ${reply}`,
    `관심 서비스: ${service}`,
    `의뢰 범위: ${oneLine(data.scope, 60) || '상담 후 함께 결정'}`,
    `행사일·희망 납기: ${oneLine(data.schedule, 100) || '-'}`,
    `장소·참석 규모: ${oneLine(data.scale, 100) || '-'}`,
    `예산 범위: ${oneLine(data.budget, 100) || '-'}`,
    '',
    '문의 내용:',
    message,
    '',
    '---',
    `개인정보 수집·이용 동의: 동의함`,
    `접수 페이지: ${oneLine(data.page, 200) || '-'}`,
    `접수 시각: ${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}`
  ];
  const emailMatch = reply.match(/[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+/);
  try {
    await smtpSend({
      password: env.SMTP_PASS,
      subject: `[홈페이지 문의] ${name} · ${service}`,
      text: lines.join('\n'),
      replyTo: emailMatch ? emailMatch[0] : null
    });
    return json({ ok: true });
  } catch (err) {
    console.log('inquiry send failed', String(err && err.message || err).replace(/AUTH.*/i, 'AUTH ***'));
    return json({ ok: false, error: 'send_failed' }, 502);
  }
}

export const onRequest = () => json({ ok: false, error: 'method_not_allowed' }, 405);
