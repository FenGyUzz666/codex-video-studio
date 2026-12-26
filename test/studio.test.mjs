import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';

function project(t) {
  const base = resolve(tmpdir());
  const dir = mkdtempSync(join(base, 'video-studio-'));
  assert.equal(dirname(dir), base);
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return join(dir, '茶铺 film');
}

function cli(...args) {
  const result = spawnSync(process.execPath, ['studio.mjs', ...args], {
    cwd: dirname(import.meta.dirname), encoding: 'utf8', windowsHide: true,
  });
  if (result.error) throw result.error;
  assert.equal(result.signal, null);
  return result;
}

function create(command, dir, ...options) {
  const { status, stderr } = cli(command, dir, ...options);
  assert.equal(status, 0, stderr);
  for (const file of ['index.html', 'storyboard.md', 'lib/gsap.min.js']) {
    assert.ok(statSync(join(dir, file)).size > 0, file);
  }
}

test('new creates a 2D starter and adds Three.js only for 3d', t => {
  for (const options of [[], ['3d']]) {
    const dir = project(t);
    create('new', dir, ...options);
    assert.ok(statSync(join(dir, 'assets')).isDirectory());
    assert.equal(existsSync(join(dir, 'lib/three.min.js')), options.length > 0);
  }
});

test('demo includes the 3D scene, libraries and WAV soundtrack', t => {
  const dir = project(t);
  create('demo', dir);
  for (const file of ['dial.js', 'lib/three.min.js', 'dial.wav']) {
    assert.ok(statSync(join(dir, file)).size > 0, file);
  }
  assert.equal(readFileSync(join(dir, 'dial.wav')).toString('ascii', 8, 12), 'WAVE');
});

test('lint rejects a fractional frame rate and a missing audio declaration', t => {
  const dir = project(t);
  create('new', dir);
  const html = join(dir, 'index.html');
  const original = readFileSync(html, 'utf8');
  for (const [pattern, replacement, error] of [
    [/data-fps=["'][^"']+["']/, 'data-fps="29.97"', /fps|frame[ -]?rate|帧率/i],
    [/data-expect-audio=["'][^"']+["']/, '', /data-expect-audio/i],
  ]) {
    const invalid = original.replace(pattern, replacement);
    assert.notEqual(invalid, original);
    writeFileSync(html, invalid);
    const { status, stderr } = cli('lint', dir);
    assert.ok(status > 0, stderr);
    assert.match(stderr, error);
  }
});

test('new and demo preserve existing projects and files', t => {
  const dir = project(t);
  create('new', dir);
  const file = join(dir, 'index.html');
  writeFileSync(file, 'keep this edit');
  for (const command of ['new', 'demo']) {
    for (const target of [dir, file]) {
      assert.ok(cli(command, target).status > 0);
      assert.equal(readFileSync(file, 'utf8'), 'keep this edit');
    }
  }
});
