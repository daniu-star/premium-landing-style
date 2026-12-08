#!/usr/bin/env node
/**
 * 契约型冒烟评测：把 demo 目录按 evals/evals.json 的硬约束跑一遍。
 *
 *   node scripts/run-evals.mjs <demo-dir> [demo-dir ...] [--json]
 *
 * 检查项：文字预算（复用 check-density）、HTML 必备声明、动效钩子、禁词、
 *        背景动效（可选）、风格声明与 eval 期望是否一致。
 * 退出码 1 = 有 FAIL，便于接 CI。
 */
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const EVALS = JSON.parse(readFileSync(join(ROOT, 'evals', 'evals.json'), 'utf8'));
const args = process.argv.slice(2);
const asJson = args.includes('--json');
const dirs = args.filter(a => !a.startsWith('--'));

if (!dirs.length) {
  console.error('usage: node scripts/run-evals.mjs <demo-dir> [demo-dir ...] [--json]');
  process.exit(2);
}

function density(file) {
  const cmd = [join(ROOT, 'scripts', 'check-density.mjs'), file, '--json'];
  const opts = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] };
  try {
    return JSON.parse(execFileSync(process.execPath, cmd, opts));
  } catch (e) {
    /* check-density 在 FAIL 时退出码为 1，但 JSON 仍在 stdout 里 */
    if (e.stdout) return JSON.parse(e.stdout);
    throw e;
  }
}

function pickEval(html, dir) {
  const style = (html.match(/data-style="([^"]+)"/) || [])[1] || '';
  const byStyle = EVALS.evals.find(e => e.expect.style === style);
  if (byStyle) return { eval: byStyle, style };
  const byName = EVALS.evals.find(e => dir.toLowerCase().includes(e.expect.style));
  return { eval: byName || null, style };
}

const results = [];
for (const d of dirs) {
  const dir = resolve(d);
  const file = existsSync(join(dir, 'index.html')) ? join(dir, 'index.html') : dir;
  const rec = { dir, file, checks: [], failures: [] };
  if (!existsSync(file)) { rec.failures.push('index.html 不存在'); results.push(rec); continue; }

  const html = readFileSync(file, 'utf8');
  const dens = density(file);
  rec.density = dens;
  const c = EVALS.contract;

  const push = (name, ok, detail) => { rec.checks.push({ name, ok, detail }); if (!ok) rec.failures.push(name + (detail ? ': ' + detail : '')); };

  push('density.words', dens.words <= c.density.maxWords, `${dens.words}/${c.density.maxWords}`);
  push('density.cjk', dens.cjk <= c.density.maxCjk, `${dens.cjk}/${c.density.maxCjk}`);
  push('density.cards', dens.cards <= c.density.maxCards, `${dens.cards}/${c.density.maxCards}`);
  push('density.nav', dens.nav <= c.density.maxNav, `${dens.nav}/${c.density.maxNav}`);
  push('density.cta', dens.ctaMax <= c.density.maxCta, `${dens.ctaMax}/${c.density.maxCta}`);
  push('density.paragraph', dens.maxParaWords <= c.density.maxParaWords && dens.maxParaCjk <= c.density.maxParaCjk, `${dens.maxParaWords}w/${dens.maxParaCjk}c`);

  for (const r of c.require) push('require ' + r, html.includes(r));
  push('motion-hook', c.requireAny.some(s => html.includes(s)));
  const hits = c.forbidText.filter(w => html.includes(w));
  push('forbid-text', hits.length === 0, hits.join('|'));
  const badHtml = c.forbidHtml.filter(s => html.includes(s));
  push('forbid-html', badHtml.length === 0, badHtml.join('|'));

  const { eval: ev } = pickEval(html, dir);
  rec.evalId = ev ? ev.id : null;
  rec.style = (html.match(/data-style="([^"]+)"/) || [])[1] || null;
  if (ev) {
    push('eval.style', rec.style === ev.expect.style, `${rec.style} vs ${ev.expect.style}`);
    if (ev.expect.bgMotion) push('eval.bgMotion', html.includes('data-plm-bg'));
  }

  rec.pass = rec.failures.length === 0;
  results.push(rec);
}

if (asJson) {
  console.log(JSON.stringify(results, null, 1));
} else {
  for (const r of results) {
    console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.dir}${r.evalId ? '  [' + r.evalId + '/' + r.style + ']' : ''}`);
    for (const f of r.failures) console.log('      ✗ ' + f);
    console.log(`      words ${r.density?.words} cjk ${r.density?.cjk} cards ${r.density?.cards} cta ${r.density?.ctaMax}`);
  }
  const failed = results.filter(r => !r.pass).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
}
process.exit(results.some(r => !r.pass) ? 1 : 0);
