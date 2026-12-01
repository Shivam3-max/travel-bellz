// Tiny test runner + helpers for the Travel Bellz end-to-end suite (Playwright library, no test framework).
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { chromium } from 'playwright';

export const BASE = (process.env.E2E_URL || 'http://localhost:3860').replace(/\/$/, '');
export const DATA_DIR = process.env.E2E_DATA_DIR || '';
export const OUT = path.resolve(import.meta.dirname, 'results');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const results = [];
let current = null;
const only = process.env.E2E_ONLY ? new RegExp(process.env.E2E_ONLY, 'i') : null;

/** Read-only look into the test database, to confirm an action really saved. */
export function db() {
  if (!DATA_DIR) throw new Error('E2E_DATA_DIR is not set');
  return new DatabaseSync(path.join(DATA_DIR, 'admin.db'), { readOnly: true });
}
export const q1 = (sql, ...a) => { const d = db(); try { return d.prepare(sql).get(...a); } finally { d.close(); } };
export const qa = (sql, ...a) => { const d = db(); try { return d.prepare(sql).all(...a); } finally { d.close(); } };

export function expect(cond, msg) { if (!cond) throw new Error(msg); }

export async function launch() {
  const browser = await chromium.launch({ headless: process.env.E2E_HEADED ? false : true });
  return browser;
}

/** A page that records JS errors, console errors and 5xx responses for the current test. */
export async function newPage(ctx) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => current?.problems.push(`page error: ${e.message.split('\n')[0]}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/Failed to load resource: the server responded with a status of 404|favicon|net::ERR_ABORTED/.test(t)) return;
    current?.problems.push(`console error: ${t.slice(0, 200)}`);
  });
  page.on('response', (r) => { if (r.status() >= 500) current?.problems.push(`HTTP ${r.status()} ${r.url().replace(BASE, '')}`); });
  page.on('dialog', (d) => d.accept()); // "Delete this …?" confirmations
  return page;
}

export async function test(name, fn, page) {
  if (only && !only.test(name)) return;
  current = { name, problems: [] };
  const t0 = Date.now();
  let error = null;
  try { await fn(); } catch (e) { error = e; }
  // let late errors (after navigation) surface
  if (!error && current.problems.length) error = new Error(current.problems.join(' | '));
  const ms = Date.now() - t0;
  if (error) {
    let shot = '';
    if (page && !page.isClosed()) { shot = path.join(OUT, name.replace(/[^a-z0-9]+/gi, '_').slice(0, 80) + '.png'); try { await page.screenshot({ path: shot, fullPage: false }); } catch {} }
    results.push({ name, ok: false, ms, error: String(error.message || error).split('\n')[0].slice(0, 400), shot });
    console.log(`  ✗ ${name} (${ms} ms)\n      ${String(error.message || error).split('\n')[0].slice(0, 400)}`);
  } else {
    results.push({ name, ok: true, ms });
    console.log(`  ✓ ${name} (${ms} ms)`);
  }
  current = null;
}

/** Forget problems recorded so far in this test (e.g. a 500 we simulated on purpose). */
export function ignoreProblems() { if (current) current.problems.length = 0; }

/** Open any collapsed <details> around an element (edit forms are folded away in the admin lists). */
export async function reveal(loc) { await loc.first().evaluate((el) => { for (let d = el.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; }); return loc; }

export function section(title) { if (!only) console.log(`\n${title}`); }

export function report() {
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  return failed.length;
}

/** Go to a path and fail on a non-2xx/3xx status. */
export async function visit(page, p, { status = 200 } = {}) {
  const r = await page.goto(BASE + p, { waitUntil: 'domcontentloaded' });
  expect(r && r.status() === status, `${p} returned ${r?.status()} (expected ${status})`);
  await page.waitForLoadState('load');
  return r;
}

/** Scroll through the page so lazy images load, then return any that failed. */
export async function brokenImages(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle').catch(() => {});
  return page.evaluate(() => [...document.images].filter((i) => i.loading !== 'lazy' || i.getBoundingClientRect().top < innerHeight * 3).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src));
}

/** The <form> that contains a given button text. */
export const formWith = (scope, buttonText) => scope.locator('form').filter({ has: scope.locator(`button:has-text("${buttonText}")`) });

/** Click a submit button and wait for the server action's redirect/refresh to finish. */
export async function submit(page, button) {
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === 'POST', { timeout: 30000 }).catch(() => {}),
    button.click(),
  ]);
  await page.waitForLoadState('load');
  await page.waitForTimeout(300);
}

/** Pick files on an input and wait for the admin upload compressor to finish with them. */
export async function pickFiles(input, files) {
  await input.setInputFiles(files);
  // compressor disables submit buttons while it works, then sets data-shrunk
  await input.page().waitForFunction((el) => !el.form || ![...el.form.querySelectorAll('button')].some((b) => b.textContent === 'Preparing photo…'), await input.elementHandle(), { timeout: 20000 });
}

export const urlParam = (page, k) => new URL(page.url()).searchParams.get(k);
