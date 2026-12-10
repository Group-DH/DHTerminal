/**
    * @author Group DH Team
    * @see https://group-dh.com
    * @since 10/12/2026
**/

import { app, ipcMain } from 'electron';

const BLOCKED = ['remote-debugging-port', 'remote-debugging-pipe', 'remote-allow-origins', 'inspect', 'inspect-brk', 'inspect-port', 'js-flags'];

export function guardLaunch() {
  if (!app.isPackaged) return;
  const flagged = BLOCKED.some(s => app.commandLine.hasSwitch(s)) || process.argv.some(a => /^--?(remote-debugging|remote-allow-origins|inspect|js-flags)/i.test(a));
  if (flagged || process.env['ELECTRON_RUN_AS_NODE'] || process.env['NODE_OPTIONS']) app.exit(1);
}

export function testUserData(variable: string) {
  const dir = process.env[variable];
  if (dir && !app.isPackaged) app.setPath('userData', dir);
}

export function trustIpc(origin: string) {
  const trusted = (e: Electron.IpcMainEvent | Electron.IpcMainInvokeEvent) => {
    const frame = e.senderFrame;
    return !!frame && !frame.parent && frame.url.startsWith(origin);
  };
  const handle = ipcMain.handle.bind(ipcMain);
  const on = ipcMain.on.bind(ipcMain);
  ipcMain.handle = (channel: string, listener: (e: Electron.IpcMainInvokeEvent, ...args: any[]) => any) => handle(channel, (e, ...args) => {
    if (!trusted(e)) throw new Error('Blocked');
    return listener(e, ...args);
  });
  ipcMain.on = ((channel: string, listener: (e: Electron.IpcMainEvent, ...args: any[]) => void) => on(channel, (e, ...args) => {
    if (trusted(e)) listener(e, ...args);
  })) as typeof ipcMain.on;
}