import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('serves the application and its local assets', async () => {
  const child = spawn(process.execPath, ['server.mjs'], {
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    const [output] = await once(child.stdout, 'data');
    const base = output.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    assert.ok(base, 'server announces its address');
    for (const [path, type] of [
      ['/', 'text/html'],
      ['/src/app.js', 'text/javascript'],
      ['/src/content.js', 'text/javascript'],
      ['/src/room.js', 'text/javascript'],
      ['/src/spatial-bg.js', 'text/javascript'],
      ['/src/effects.js', 'text/javascript'],
      ['/src/skills3d.js', 'text/javascript'],
      ['/src/room-preview.js', 'text/javascript'],
      ['/src/styles.css', 'text/css'],
      ['/mark.svg', 'image/svg+xml'],
      ['/vendor/three.module.js', 'text/javascript'],
      ['/fonts/space-grotesk.woff2', 'font/woff2'],
      ['/assets/portrait.webp', 'image/webp'],
      ['/assets/autograph.mp4', 'video/mp4']
    ]) {
      const response = await fetch(base + path);
      assert.equal(response.status, 200, path);
      assert.ok(response.headers.get('content-type').startsWith(type), path);
    }
    assert.equal((await fetch(base + '/missing')).status, 404);
  } finally {
    child.kill();
  }
});
