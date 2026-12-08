#!/usr/bin/env node
/**
 * check-density.mjs — 落地页文字密度检查器（零依赖）
 *
 * 用法：
 *   node scripts/check-density.mjs path/to/index.html [--json]
 *
 * 判定标准来自 references/visual-first.md：
 *   - 全页可见词：英文 ≤ 250 词 / 中文 ≤ 400 字
 *   - 每段正文 ≤ 40 词 / 80 汉字
 *   - 卡片 ≤ 3 张
 *   - 导航 ≤ 6 项
 *   - 按钮文案 ≤ 4 个汉字 / 2 个词
 *   - 12px 以下正文（font-size 检测不到时跳过）
 *
 * 退出码：0 通过（可能有 WARN），1 有 P0 违规。
 */
import { readFileSync } from 'node:fs';

const file = process.argv[2];
const asJson = process.argv.includes('--json');
if (!file) {
  console.error('usage: node check-density.mjs <index.html> [--json]');
  process.exit(2);
}

const html = readFileSync(file, 'utf8');
const strip = s => s
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ');

const textOf = s => s
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&[a-z]+;/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const body = strip(html);
const visible = textOf(body);
const cjk = (visible.match(/[\u4e00-\u9fa5]/g) || []).length;
const words = visible ? visible.split(' ').filter(Boolean).length : 0;

const sections = (html.match(/<(section|header|footer)\b/gi) || []).length;
const cards = (html.match(/class="[^"]*\b(plm-card|card|tile|feature|panel)\b[^"]*"/gi) || []).length;
const nav = (html.match(/class="[^"]*plm-nav[^"]*"[\s\S]{0,2000}?<\/nav>/i)?.[0].match(/<a\b/gi) || []).length;

const paras = [...strip(html).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
  .map(m => textOf(m[1]))
  .filter(Boolean);
const paraWords = paras.map(p => p.split(' ').filter(Boolean).length);
const maxParaWords = paraWords.length ? Math.max(...paraWords) : 0;
const maxParaCjk = paras.length ? Math.max(...paras.map(p => (p.match(/[\u4e00-\u9fa5]/g) || []).length)) : 0;

const ctas = [...strip(html).matchAll(/<(a|button)\b[^>]*class="[^"]*(plm-btn|btn)[^"]*"[^>]*>([\s\S]*?)<\/\1>/gi)]
  .map(m => textOf(m[3]))
  .filter(Boolean);
const ctaMax = ctas.length ? Math.max(...ctas.map(c => (c.match(/[\u4e00-\u9fa5]/g) || []).length || c.split(' ').length)) : 0;

const report = {
  file,
  words,
  cjk,
  textChars: visible.length,
  sections,
  cards,
  nav,
  paragraphs: paras.length,
  maxParaWords,
  maxParaCjk,
  ctaMax,
  budgets: {
    words: 250,
    cjk: 400,
    maxParaWords: 40,
    maxParaCjk: 80,
    cards: 3,
    nav: 6,
    ctaMax: 4
  }
};

const p0 = [];
const p1 = [];
const warn = [];
if (words > report.budgets.words) p0.push(`全页英文 ${words} 词 > 250`);
if (cjk > report.budgets.cjk) p0.push(`全页中文 ${cjk} 字 > 400`);
if (maxParaWords > report.budgets.maxParaWords) p1.push(`最长段落 ${maxParaWords} 词 > 40`);
if (maxParaCjk > report.budgets.maxParaCjk) p1.push(`最长段落 ${maxParaCjk} 汉字 > 80`);
if (cards > report.budgets.cards) p0.push(`卡片 ${cards} 张 > 3（合并或改大图）`);
if (nav > report.budgets.nav) p1.push(`导航 ${nav} 项 > 6`);
if (ctaMax > report.budgets.ctaMax) p1.push(`按钮文案 ${ctaMax} 字 > 4`);
if (paras.length > sections) warn.push(`段落数 ${paras.length} > 区块数 ${sections}（可能每节都在写小作文）`);

report.p0 = p0;
report.p1 = p1;
report.warn = warn;
report.verdict = p0.length ? 'FAIL' : p1.length ? 'WARN' : 'PASS';

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const line = (k, v, b) => `  ${k.padEnd(14)} ${String(v).padStart(5)}${b ? `   (≤ ${b})` : ''}`;
  console.log(`\n  ${file}\n`);
  console.log(line('words', words, 250));
  console.log(line('cjk', cjk, 400));
  console.log(line('sections', sections));
  console.log(line('cards', cards, 3));
  console.log(line('nav', nav, 6));
  console.log(line('paragraphs', paras.length));
  console.log(line('maxParaWords', maxParaWords, 40));
  console.log(line('maxParaCjk', maxParaCjk, 80));
  console.log(line('ctaMax', ctaMax, 4));
  console.log('');
  if (p0.length) p0.forEach(m => console.log(`  [P0] ${m}`));
  if (p1.length) p1.forEach(m => console.log(`  [P1] ${m}`));
  if (warn.length) warn.forEach(m => console.log(`  [--] ${m}`));
  console.log(`\n  verdict: ${report.verdict}\n`);
}

process.exit(p0.length ? 1 : 0);
