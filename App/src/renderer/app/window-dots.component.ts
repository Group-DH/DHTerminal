/**
    * @author Group DH Team
    * @see https://group-dh.com
    * @since 10/12/2026
**/

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-window-dots',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="dot dot--minimize" [disabled]="disabled()" [title]="minimizeLabel()" [attr.aria-label]="minimizeLabel()" (click)="minimize.emit()"><svg viewBox="0 0 13 13" aria-hidden="true"><path d="M3.6 6.5h5.8"/></svg></button>
    <button type="button" class="dot dot--close" [disabled]="disabled()" [title]="closeLabel()" [attr.aria-label]="closeLabel()" (click)="close.emit()"><svg viewBox="0 0 13 13" aria-hidden="true"><path d="M4.2 4.2l4.6 4.6M8.8 4.2l-4.6 4.6"/></svg></button>
  `,
  styles: [`
    :host { display: flex; align-items: center; gap: 8px; flex: none; align-self: stretch; padding: 0 14px 0 10px; -webkit-app-region: no-drag; }
    .dot { position: relative; display: block; flex: none; width: 13px; height: 13px; padding: 0; border: none; border-radius: 50%; background: var(--dot); box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.22); transition: filter 0.12s, background 0.12s; }
    .dot::before { content: ''; position: absolute; inset: -6px -4px; }
    .dot svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: rgba(0, 0, 0, 0.58); stroke-width: 1.4; stroke-linecap: round; opacity: 0; transition: opacity 0.12s; }
    :host(:hover) .dot:not(:disabled) svg, .dot:focus-visible svg { opacity: 1; }
    .dot:active:not(:disabled) { filter: brightness(0.86); }
    .dot:focus-visible { outline: 2px solid #4f94f0; outline-offset: 2px; }
    .dot--minimize { --dot: #ff9f0a; }
    .dot--close { --dot: #ff5f57; }
    .dot:disabled { --dot: rgba(128, 128, 128, 0.35); box-shadow: none; }
  `],
})
export class WindowDotsComponent {
  disabled = input(false);
  minimizeLabel = input('Minimize');
  closeLabel = input('Close');
  minimize = output<void>();
  close = output<void>();
}
