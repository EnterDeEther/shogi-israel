// AGPL-3.0-or-later, like the rest of src/learn/.

import type { Stage } from './interfaces';

const START = 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL';
const NS = 'http://www.w3.org/2000/svg';

function grid(sfen: string): string[] {
  const out: string[] = [];
  for (const row of sfen.split(' ')[0].split('/')) {
    let pro = '';
    for (const ch of row) {
      if (ch === '+') pro = '+';
      else if (ch >= '1' && ch <= '9') out.push(...Array<string>(Number(ch)).fill(''));
      else { out.push(pro + ch); pro = ''; }
    }
  }
  return out;
}

const at = (sq: string) => 'abcdefghi'.indexOf(sq[1]) * 9 + 9 - Number(sq[0]);

function shape(stage: Stage): string[] {
  const last = stage.levels[stage.levels.length - 1];
  const level = last.scenario?.length ? last : stage.levels[0];
  const g = grid(level.sfen);
  for (const { usi, color } of level.scenario ?? []) {
    const to = at(usi.slice(2, 4));
    if (usi[1] === '*') g[to] = color === 'sente' ? usi[0] : usi[0].toLowerCase();
    else {
      const from = at(usi.slice(0, 2));
      g[to] = usi.endsWith('+') && !g[from].startsWith('+') ? `+${g[from]}` : g[from];
      g[from] = '';
    }
  }
  return g;
}

function node(tag: string, attrs: Record<string, string>): SVGElement {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}

export function boardThumb(stage: Stage): SVGElement {
  const g = shape(stage);
  const start = grid(START);
  const game = g.filter(Boolean).length >= 30 && g.some((p, i) => p && p === p.toUpperCase() && start[i] !== p);
  const d: Record<string, string> = { s: '', g: '', 's rest': '', 'g rest': '' };
  g.forEach((p, i) => {
    if (!p) return;
    const x = (i % 9) * 10;
    const y = Math.floor(i / 9) * 10;
    const sente = p === p.toUpperCase();
    const cls = `${sente ? 's' : 'g'}${game && start[i] === p ? ' rest' : ''}`;
    d[cls] += sente
      ? `M${x + 5} ${y + 1}L${x + 8.4} ${y + 3.2}L${x + 9} ${y + 9}H${x + 1}L${x + 1.6} ${y + 3.2}Z`
      : `M${x + 5} ${y + 9}L${x + 8.4} ${y + 6.8}L${x + 9} ${y + 1}H${x + 1}L${x + 1.6} ${y + 6.8}Z`;
  });
  let lines = '';
  for (let i = 1; i < 9; i++) lines += `M${i * 10} 0V90M0 ${i * 10}H90`;
  const svg = node('svg', { viewBox: '0 0 90 90' });
  svg.append(node('path', { class: 'ln', d: lines }));
  for (const [cls, path] of Object.entries(d)) if (path) svg.append(node('path', { class: cls, d: path }));
  return svg;
}
