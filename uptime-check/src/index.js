import { EmailMessage } from 'cloudflare:email';

const CHECKS = [
  { name: 'Photo host', url: 'https://images.akhilsaxena.com/photos/wildlife/gentlegiants-373ba4c9-lg.webp', ok: (r) => r.status === 200 && (r.headers.get('content-type') || '').startsWith('image/') },
  { name: 'Main site', url: 'https://akhilsaxena.com/', ok: (r) => r.status === 200 },
  { name: 'Photos site', url: 'https://photos.akhilsaxena.com/', ok: (r) => r.status === 200 && (r.headers.get('content-type') || '').includes('text/html') },
  { name: 'Private originals still blocked', url: 'https://images.akhilsaxena.com/private/uptime-probe', ok: (r) => r.status === 403 },
];

async function probe(check) {
  let last = 'no response';
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(check.url, { cf: { cacheTtl: 0 }, headers: { 'cache-control': 'no-cache', 'user-agent': 'uptime-check' }, signal: AbortSignal.timeout(15000) });
      if (check.ok(res)) return null;
      last = `status ${res.status}`;
    } catch (e) {
      last = String(e && e.message ? e.message : e);
    }
  }
  return `${check.name}: ${last} (${check.url})`;
}

async function send(env, subject, lines) {
  const raw = [
    `From: Uptime check <${env.FROM}>`,
    `To: ${env.TO}`,
    `Subject: ${subject}`,
    `Message-ID: <${crypto.randomUUID()}@akhilsaxena.com>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    '',
    ...lines,
    '',
  ].join('\r\n');
  await env.MAIL.send(new EmailMessage(env.FROM, env.TO, raw));
}

async function run(env) {
  const failures = (await Promise.all(CHECKS.map(probe))).filter(Boolean);
  const now = failures.map((f) => f.split(':')[0]).sort().join('|');
  const before = (await env.STATE.get('failing')) || '';
  if (now === before) return { failures, changed: false };
  // Send first, record second: if the email fails, the next run tries again.
  if (failures.length) await send(env, `DOWN: ${failures.length} check(s) failing on akhilsaxena.com`, ['These checks are failing:', '', ...failures, '', 'You will get one more email when everything is back.']);
  else await send(env, 'RECOVERED: akhilsaxena.com checks are passing', ['All checks are passing again.']);
  await env.STATE.put('failing', now);
  return { failures, changed: true };
}

// Deploy with a TEST_ONCE var (any new value) to send one test email on the next run.
// The outcome is written to KV under `test`, so a deploy can be proven without waiting for an outage.
async function testOnce(env) {
  if ((await env.STATE.get('test-id')) === env.TEST_ONCE) return;
  await env.STATE.put('test-id', env.TEST_ONCE);
  try {
    await send(env, 'TEST: uptime check can reach you', ['This is a one-off test from the uptime check.']);
    await env.STATE.put('test', `sent ${env.TEST_ONCE}`);
  } catch (e) {
    await env.STATE.put('test', `failed ${env.TEST_ONCE}: ${String(e && e.message ? e.message : e)}`);
  }
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(env.TEST_ONCE ? testOnce(env) : run(env));
  },
  async fetch(request, env) {
    const token = new URL(request.url).searchParams.get('test');
    if (!env.TEST_TOKEN || token !== env.TEST_TOKEN) return new Response('Not found', { status: 404 });
    const failures = (await Promise.all(CHECKS.map(probe))).filter(Boolean);
    await send(env, 'TEST: uptime check is set up', ['This is a one-off test from the uptime check.', '', failures.length ? failures.join('\n') : 'All checks passing right now.']);
    return Response.json({ failures, emailed: true });
  },
};
