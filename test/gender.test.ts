import { describe, expect, test } from 'bun:test';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { genderHtml, resolve, TOKEN } from '../src/lib/gender';

describe('resolve', () => {
  test('picks each form', () => {
    expect(resolve('⟦לחץ|לחצי⟧ על ⟦אתה|את⟧', 'm')).toBe('לחץ על אתה');
    expect(resolve('⟦לחץ|לחצי⟧ על ⟦אתה|את⟧', 'f')).toBe('לחצי על את');
  });
  test('masculine by default, text without tokens unchanged', () => {
    expect(resolve('⟦נסה|נסי⟧ שוב')).toBe('נסה שוב');
    expect(resolve('בלי טוקנים', 'f')).toBe('בלי טוקנים');
  });
});

describe('genderHtml', () => {
  test('text keeps the masculine form as text and the feminine form in an attribute', () => {
    expect(genderHtml('<p>⟦נסה|נסי⟧ שוב</p>')).toBe('<p><span class="gm">נסה</span><span class="gf" data-t="נסי"></span> שוב</p>');
    expect(genderHtml('<p>⟦נסה|נסי⟧ "שוב"</p>').replace(/<[^>]+>/g, '')).toBe('נסה "שוב"');
    expect(genderHtml('<p>⟦אמר "כן"|אמרה "כן"⟧</p>')).toBe('<p><span class="gm">אמר "כן"</span><span class="gf" data-t="אמרה &quot;כן&quot;"></span></p>');
  });
  test('shown attributes take the masculine form and keep both in data-g-*', () => {
    expect(genderHtml('<div aria-label="⟦בחר|בחרי⟧ תשובה" class="x">')).toBe('<div aria-label="בחר תשובה" class="x" data-g-aria-label="⟦בחר|בחרי⟧ תשובה">');
  });
  test('task hints keep both forms for the task script', () => {
    expect(genderHtml('<div data-task data-hint="⟦חפש|חפשי⟧ את המלך" data-why="⟦אתה|את⟧ צודק">')).toBe('<div data-task data-hint="חפש את המלך" data-why="אתה צודק" data-g-data-hint="⟦חפש|חפשי⟧ את המלך" data-g-data-why="⟦אתה|את⟧ צודק">');
  });
  test('other attributes and raw-text elements take the masculine form', () => {
    expect(genderHtml('<meta content="⟦נסה|נסי⟧ שוגי">')).toBe('<meta content="נסה שוגי">');
    expect(genderHtml('<script type="application/ld+json">{"name":"⟦נסה|נסי⟧"}</script>')).toBe('<script type="application/ld+json">{"name":"נסה"}</script>');
    expect(genderHtml('<option>⟦בחר|בחרי⟧</option>')).toBe('<option>בחר</option>');
  });
  test('a script that runs is left as written, so its CSP hash still matches', () => {
    for (const open of ['<script>', '<script type="module">', '<script type="text/javascript" data-x="1">', "<script type='module'>"]) {
      const el = `${open}const t = "⟦נסה|נסי⟧";</script>`;
      expect(genderHtml(`<p>⟦נסה|נסי⟧</p>${el}`)).toBe(`<p><span class="gm">נסה</span><span class="gf" data-t="נסי"></span></p>${el}`);
    }
  });
  test('the title keeps both forms for the page script', () => {
    expect(genderHtml('<title>⟦יודע|יודעת⟧ שחמט?</title>')).toBe('<title data-g="⟦יודע|יודעת⟧ שחמט?">יודע שחמט?</title>');
  });
});

describe('tokens in the source', () => {
  test('every ⟦ opens a well-formed token', () => {
    const files = execSync('git ls-files src api supabase', { encoding: 'utf8' }).split('\n')
      .filter((f) => /\.(astro|ts|mdx|json|html)$/.test(f) && !f.includes('tsume/data') && !f.endsWith('lib/gender.ts'));
    for (const f of files) {
      const s = readFileSync(f, 'utf8').replace(TOKEN, '');
      expect({ f, left: s.includes('⟦') || s.includes('⟧') }).toEqual({ f, left: false });
    }
  });
});
