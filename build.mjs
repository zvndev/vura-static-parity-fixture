// Vura snapshots deployment policy before the build. Verify the checked-in
// CSP against the page without modifying that policy in the worker.
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
cpSync('site', 'dist', { recursive: true });

const html = readFileSync('dist/index.html', 'utf8');
const inline = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
if (inline === undefined) throw new Error('site/index.html has no inline script');
const hash = createHash('sha256').update(inline).digest('base64');

const config = JSON.parse(readFileSync('vura.json', 'utf8'));
const csp = config.headers.find(rule => rule.source === '/(.*)')?.headers['Content-Security-Policy'];
if (!csp?.includes(`'sha256-${hash}'`)) throw new Error(`Update the inline hash in vura.json to sha256-${hash}`);
console.log(`CSP script hash sha256-${hash}`);
