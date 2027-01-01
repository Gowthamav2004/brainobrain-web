const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 9333;
const OUT = path.join(__dirname, '..', 'mobile-preview');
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
  fs.mkdirSync(OUT, { recursive: true });
  const userData = path.join(process.env.TEMP || '.', 'bob-mobile-chrome');
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userData}`,
    '--window-size=390,844',
    'about:blank'
  ], { stdio: 'ignore' });

  let version = '';
  for (let i = 0; i < 30; i += 1) {
    try {
      version = await get(`http://127.0.0.1:${PORT}/json/version`);
      break;
    } catch (err) {
      await sleep(200);
    }
  }
  if (!version) throw new Error('Chrome did not start');

  const targets = JSON.parse(await get(`http://127.0.0.1:${PORT}/json`));
  const page = targets.find((target) => target.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => { ws.addEventListener('open', resolve); });

  let nextId = 0;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
  });

  function send(method, params = {}) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      pending.set(id, (message) => {
        if (message.error) reject(new Error(JSON.stringify(message.error)));
        else resolve(message.result);
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Network.setUserAgentOverride', {
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
  });
  await send('Page.enable');

  const pages = [
    ['http://localhost:5173/', 'home'],
    ['http://localhost:5173/aboutus', 'about'],
    ['http://localhost:5173/classes', 'programs'],
    ['http://localhost:5173/contactus', 'contact'],
    ['http://localhost:5173/franchising', 'franchise']
  ];

  for (const [url, name] of pages) {
    await send('Page.navigate', { url });
    await sleep(1200);
    await send('Runtime.evaluate', {
      expression: `(() => { const btn = document.querySelector('.intro-skip'); if (btn) btn.click(); return !!btn; })()`,
      returnByValue: true
    });
    await sleep(1400);
    await send('Runtime.evaluate', {
      expression: `(() => { const close = document.querySelector('.franchise-modal-close-btn'); if (close) close.click(); window.scrollTo(0, 0); })()`,
      returnByValue: true
    });
    await sleep(300);
    const metrics = await send('Page.getLayoutMetrics');
    const width = Math.ceil(metrics.cssContentSize.width);
    const height = Math.min(Math.ceil(metrics.cssContentSize.height), 7000);
    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height, scale: 1 }
    });
    const file = path.join(OUT, `${name}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log(name, width, height);
  }

  ws.close();
  chrome.kill();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
