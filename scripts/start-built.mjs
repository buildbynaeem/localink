import { serve } from '@hono/node-server';

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '127.0.0.1';

console.log('Boot: start-built.mjs initializing...');

(async () => {
  try {
    const mod = await import('../build/server/index.js');
    console.log('Loaded built server module keys:', Object.keys(mod));
    let serverLike = mod?.default ?? mod;
    // If default export is a Promise (due to top-level await), await it
    if (serverLike && typeof serverLike.then === 'function') {
      console.log('Default export is a Promise, awaiting resolution...');
      serverLike = await serverLike;
    }
    console.log('Resolved server export keys:', Object.keys(serverLike || {}));
    const handler = serverLike?.fetch ?? serverLike?.app?.fetch ?? serverLike;
    console.log('Handler type:', typeof handler);
    if (typeof handler !== 'function') {
      console.error('Unable to determine fetch handler from built server export. Keys:', Object.keys(serverLike || {}));
      process.exit(1);
    }
    console.log(`Starting Hono server on http://${host}:${port}`);
    const s = serve({ fetch: handler, port, hostname: host });
    try {
      const addr = s?.address?.();
      if (addr) console.log('Server address:', addr);
    } catch {}
  } catch (err) {
    console.error('Failed to start built server:', err);
    process.exit(1);
  }
})();