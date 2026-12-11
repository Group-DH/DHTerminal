/**
    * @author Group DH Team
    * @see https://group-dh.com
    * @since 11/12/2026
**/

import { app } from 'electron';
import { mkdirSync, readFileSync, renameSync, watch, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type GroupLanguage = 'nl' | 'en' | 'fr' | 'de';

const folder = () => join(app.getPath('appData'), 'Group DH');
const file = () => join(folder(), 'language.json');
const valid = (language: unknown): language is GroupLanguage => language === 'nl' || language === 'en' || language === 'fr' || language === 'de';

export function readGroupLanguage(): GroupLanguage | null {
  try { const language = JSON.parse(readFileSync(file(), 'utf8')).language; return valid(language) ? language : null; } catch { return null; }
}

export function writeGroupLanguage(language: GroupLanguage) {
  if (!valid(language) || readGroupLanguage() === language) return;
  try {
    mkdirSync(folder(), { recursive: true });
    writeFileSync(file() + '.tmp', JSON.stringify({ language }), 'utf8');
    renameSync(file() + '.tmp', file());
  } catch {}
}

export function watchGroupLanguage(onChange: (language: GroupLanguage) => void) {
  let timer: NodeJS.Timeout | null = null;
  try {
    mkdirSync(folder(), { recursive: true });
    watch(folder(), (_e, name) => {
      if (name !== 'language.json') return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { const language = readGroupLanguage(); if (language) onChange(language); }, 120);
    });
  } catch {}
}