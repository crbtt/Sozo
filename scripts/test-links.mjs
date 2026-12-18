// Starts `astro preview` on the current build, runs the link check against it, stops the server.
import { spawn } from 'node:child_process';

const base = (process.env.SITE_BASE || '/').replace(/\/?$/, '/');
const url = `http://localhost:4322${base}`;
const server = spawn('npx', ['astro', 'preview', '--port', '4322'], { stdio: 'ignore' });

let code = 1;
try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(url)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  const check = spawn('node', ['scripts/check-links.mjs', url], { stdio: 'inherit' });
  code = await new Promise((resolve) => check.on('exit', resolve));
} finally {
  server.kill();
}
process.exit(code);
