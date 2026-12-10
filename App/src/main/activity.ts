/**
    * @author Group DH Team
    * @see https://group-dh.com
    * @since 10/12/2026
**/

import { app } from 'electron';
import { mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

interface Track { typed: boolean; started: number; output: string; tail: string; fullscreen: boolean; timer: NodeJS.Timeout | null; }

const LONG_MS = 15_000;
const QUIET_MS = 1_500;
const tracks = new Map<number, Track>();
const ANSI = /\x1b\[[0-9;?]*[ -\/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[()][0-9A-B]|\x1b[=>78DEHM]/g;
const PROMPT = /(?:PS [^\n]*>|[A-Za-z]:\\[^\n]*>|[$#%❯➜λ»])\s*$/;
const HARMLESS = /\b(?:0|no) (?:errors?|failures?|failed|vulnerabilities)\b|\berrors?: 0\b|\bfailed: 0\b|\bwithout errors?\b/gi;
const FAILURE = /\b(?:error|failed|failure|fatal|exception|traceback|denied)\b|ERR!|is not recognized|cannot find|command not found|no such file/i;

const track = (id: number): Track => {
  let t = tracks.get(id);
  if (!t) { t = { typed: false, started: 0, output: '', tail: '', fullscreen: false, timer: null }; tracks.set(id, t); }
  return t;
};

export function input(id: number, data: string) {
  const t = track(id);
  if (t.fullscreen || t.started) return;
  for (const ch of data) {
    if (ch === '\r' || ch === '\n') {
      if (t.typed) { t.started = Date.now(); t.output = ''; t.tail = ''; }
      t.typed = false;
      if (t.started) return;
    } else if (ch === '\x03' || ch === '\x15') t.typed = false;
    else if (ch >= ' ' && ch !== '\x7f') t.typed = true;
  }
}

export function output(id: number, data: string) {
  const t = track(id);
  if (data.includes('\x1b[?1049h') || data.includes('\x1b[?47h')) { t.fullscreen = true; t.started = 0; }
  if (data.includes('\x1b[?1049l') || data.includes('\x1b[?47l')) { t.fullscreen = false; t.typed = false; }
  if (!t.started || t.fullscreen) return;
  const clean = data.replace(ANSI, '').replace(/\r/g, '');
  t.output = (t.output + clean).slice(-65_536);
  t.tail = (t.tail + clean).slice(-512);
  if (t.timer) clearTimeout(t.timer);
  t.timer = setTimeout(() => settle(id), QUIET_MS);
}

export function end(id: number) {
  const t = tracks.get(id);
  if (t?.timer) clearTimeout(t.timer);
  tracks.delete(id);
}

function settle(id: number) {
  const t = tracks.get(id);
  if (!t || !t.started) return;
  t.timer = null;
  const lastLine = t.tail.trimEnd().split('\n').pop() ?? '';
  if (!PROMPT.test(lastLine)) return;
  const took = Date.now() - t.started - QUIET_MS;
  const body = t.output.slice(0, Math.max(0, t.output.length - lastLine.length));
  t.started = 0;
  t.output = '';
  t.tail = '';
  if (took < LONG_MS) return;
  report(Math.round(took / 1000), !FAILURE.test(body.replace(HARMLESS, '')));
}

function report(seconds: number, ok: boolean) {
  try {
    const folder = join(app.getPath('appData'), 'Group DH');
    const file = join(folder, 'terminal.json');
    mkdirSync(folder, { recursive: true });
    writeFileSync(file + '.tmp', JSON.stringify({ id: Date.now(), at: new Date().toISOString(), seconds, ok }), 'utf8');
    renameSync(file + '.tmp', file);
  } catch {}
}