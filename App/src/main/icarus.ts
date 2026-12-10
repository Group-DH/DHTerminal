/**
    * @author Group DH Team
    * @see https://group-dh.com
    * @since 10/12/2026
**/

import { app, BrowserWindow, net, screen } from 'electron';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type IcarusResult = 'summoned' | 'installing' | 'failed';

const REPO = 'Group-DH/DHIcarus';
const exe = () => join(process.env['LOCALAPPDATA'] ?? join(app.getPath('home'), 'AppData', 'Local'), 'Programs', 'dhicarus', 'DHIcarus.exe');
let installing: Promise<IcarusResult> | null = null;

function launch(file: string, point: Electron.Point) {
  const child = spawn(file, ['--drop', String(point.x), String(point.y)], { detached: true, stdio: 'ignore', windowsHide: false });
  child.on('error', () => {});
  child.unref();
}

async function latestTag(): Promise<string | null> {
  const r = await net.fetch(`https://github.com/${REPO}/releases/latest`);
  const m = /\/releases\/tag\/(v\d+\.\d+\.\d+)$/.exec(r.url);
  return m ? m[1] : null;
}

async function digestOf(tag: string, asset: string): Promise<string | null> {
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/tags/${tag}`, { headers: { 'User-Agent': app.getName(), Accept: 'application/vnd.github+json' } });
    if (!r.ok) return null;
    const release = await r.json() as { assets?: { name: string; digest?: string }[] };
    const digest = release.assets?.find(a => a.name === asset)?.digest ?? '';
    return digest.startsWith('sha256:') ? digest.slice(7).toLowerCase() : null;
  } catch { return null; }
}

async function install(point: Electron.Point): Promise<IcarusResult> {
  const tag = await latestTag();
  if (!tag) return 'failed';
  const asset = `DHIcarus-Setup-${tag}.exe`;
  const r = await net.fetch(`https://github.com/${REPO}/releases/download/${tag}/${asset}`);
  if (!r.ok) return 'failed';
  const data = Buffer.from(await r.arrayBuffer());
  if (data.length < 4096 || data.readUInt16LE(0) !== 0x5a4d) return 'failed';
  const digest = await digestOf(tag, asset);
  if (digest && createHash('sha256').update(data).digest('hex') !== digest) return 'failed';
  const file = join(mkdtempSync(join(tmpdir(), 'dhicarus-')), asset);
  writeFileSync(file, data, { flag: 'wx' });
  launch(file, point);
  return 'installing';
}

export function summonIcarus(win: BrowserWindow | null, x: number, y: number): Promise<IcarusResult> {
  if (process.platform !== 'win32' || !win) return Promise.resolve('failed');
  const bounds = win.getContentBounds();
  const point = screen.dipToScreenPoint({ x: Math.round(bounds.x + (Number(x) || 0)), y: Math.round(bounds.y + (Number(y) || 0)) });
  if (existsSync(exe())) { launch(exe(), point); return Promise.resolve('summoned'); }
  if (!installing) installing = install(point).catch((): IcarusResult => 'failed').finally(() => { installing = null; });
  return installing;
}