const { spawn } = require('child_process');
const http = require('http');

const PORT = 9334;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${process.env.TEMP}\\bob-modal-measure`,
    'about:blank'
  ], { stdio: 'ignore' });

  let ready = '';
  for (let i = 0; i < 30 && !ready; i += 1) {
    try { ready = await get(`http://127.0.0.1:${PORT}/json/version`); } catch (err) { await sleep(200); }
  }
  const targets = JSON.parse(await get(`http://127.0.0.1:${PORT}/json`));
  const page = targets.find((target) => target.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve));

  let nextId = 0;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, (message) => (message.error ? reject(new Error(JSON.stringify(message.error))) : resolve(message.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Page.navigate', { url: 'http://localhost:5173/' });
  await sleep(1500);
  await send('Runtime.evaluate', {
    expression: `document.querySelector('.intro-skip')?.click()`,
    returnByValue: true
  });
  await sleep(2500);
  const result = await send('Runtime.evaluate', {
    expression: `(() => {
      const header = document.querySelector('.franchise-modal-header');
      const h2 = document.querySelector('.franchise-modal-header h2');
      const p = document.querySelector('.franchise-modal-header p');
      const cs = (el) => el ? getComputedStyle(el) : null;
      const box = (el) => el ? el.getBoundingClientRect() : null;
      return {
        open: !!document.querySelector('.franchise-modal-container'),
        header: header && { height: box(header).height, pad: cs(header).padding, display: cs(header).display, overflow: cs(header).overflow },
        badge: (() => { const el = document.querySelector('.franchise-modal-badge'); const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return { top: r.top, height: r.height, position: s.position, display: s.display }; })(),
        h2: h2 && { top: box(h2).top, height: box(h2).height, position: cs(h2).position, display: cs(h2).display },
        p: p && { top: box(p).top, height: box(p).height, position: cs(p).position }
      };
    })()`,
    returnByValue: true
  });
  console.log(JSON.stringify(result.result.value, null, 2));
  ws.close();
  chrome.kill();
}

main().catch((err) => { console.error(err); process.exit(1); });
