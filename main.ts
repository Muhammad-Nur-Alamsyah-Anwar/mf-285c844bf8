import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'))!;
const id = name.slice(0, -3);
const text = readFileSync(join(inDir, name), 'latin1');

const counts = new Map<string, number>();
const len = text.length;

function isLetter(code: number): boolean {
  return code >= 97 && code <= 122;
}

for (let i = 0; i < len; ) {
  if (!isLetter(text.charCodeAt(i))) {
    i++;
    continue;
  }
  const start = i;
  while (i < len && isLetter(text.charCodeAt(i))) i++;
  const word = text.slice(start, i);
  counts.set(word, (counts.get(word) ?? 0) + 1);
}

type Entry = [string, number];
const top: Entry[] = [];
const ranksBefore = (a: Entry, b: Entry): boolean =>
  a[1] > b[1] || (a[1] === b[1] && a[0] < b[0]);

for (const entry of counts) {
  if (top.length === 10) {
    if (!ranksBefore(entry, top[9])) continue;
    top[9] = entry;
  } else {
    top.push(entry);
  }
  for (let j = top.length - 1; j > 0 && ranksBefore(top[j], top[j - 1]); j--) {
    [top[j - 1], top[j]] = [top[j], top[j - 1]];
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, id + '.out'), top.map(([w, c]) => `${w} ${c}\n`).join(''));
