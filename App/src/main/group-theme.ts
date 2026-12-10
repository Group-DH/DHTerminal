/**
    * @author Group DH Team
    * @see https://group-dh.com
    * @since 10/12/2026
**/

import { app } from 'electron';
import { mkdirSync, readFileSync, renameSync, watch, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type GroupTheme = 'light' | 'dark' | 'system';

const folder = () => join(app.getPath('appData'), 'Group DH');
const file = () => join(folder(), 'theme.json');
const valid = (theme: unknown): theme is GroupTheme => theme === 'light' || theme === 'dark' || theme === 'system';

export function readGroupTheme(): GroupTheme | null {
  try { const theme = JSON.parse(readFileSync(file(), 'utf8')).theme; return valid(theme) ? theme : null; } catch { return null; }
}

export function writeGroupTheme(theme: GroupTheme) {
  if (!valid(theme) || readGroupTheme() === theme) return;
  try {
    mkdirSync(folder(), { recursive: true });
    writeFileSync(file() + '.tmp', JSON.stringify({ theme }), 'utf8');
    renameSync(file() + '.tmp', file());
  } catch {}
}

export function watchGroupTheme(onChange: (theme: GroupTheme) => void) {
  let timer: NodeJS.Timeout | null = null;
  try {
    mkdirSync(folder(), { recursive: true });
    watch(folder(), (_e, name) => {
      if (name !== 'theme.json') return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { const theme = readGroupTheme(); if (theme) onChange(theme); }, 120);
    });
  } catch {}
}
