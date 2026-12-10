/**
    * @author Group DH Team
    * @see https://group-dh.com
    * @since 10/12/2026
**/

import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-icarus-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button" class="icarus-btn" [class.busy]="busy()" [attr.title]="label()" [attr.aria-label]="label()" [disabled]="busy()" (click)="click()"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2.6 20.2 7.3v9.4L12 21.4 3.8 16.7V7.3Z" /></svg></button>`,
  styles: [`
    :host { display: inline-flex; -webkit-app-region: no-drag; }
    .icarus-btn { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 30px; padding: 0; border: 0; border-radius: 8px; background: transparent; color: #4f94f0; cursor: var(--cursor-pointer, pointer); transition: background-color .15s ease, transform .15s ease; }
    .icarus-btn:hover { background: color-mix(in srgb, #4f94f0 14%, transparent); }
    .icarus-btn:active { transform: translateY(1px); }
    .icarus-btn:focus-visible { outline: 2px solid #4f94f0; outline-offset: 1px; }
    .icarus-btn svg { pointer-events: none; }
    .icarus-btn svg path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
    .icarus-btn.busy { cursor: var(--cursor-wait, progress); }
    .icarus-btn.busy svg { animation: icarus-pulse 1s ease-in-out infinite; }
    @keyframes icarus-pulse { 50% { opacity: .4; transform: scale(.86); } }
    @media (prefers-reduced-motion: reduce) { .icarus-btn.busy svg { animation: none; opacity: .6; } }
  `]
})
export class IcarusButtonComponent {
  readonly label = input('Icarus');
  readonly summon = output<{ x: number; y: number; done: (result: string) => void }>();
  readonly busy = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  click() {
    if (this.busy()) return;
    const r = this.host.nativeElement.getBoundingClientRect();
    this.busy.set(true);
    this.summon.emit({ x: r.left + r.width / 2, y: r.bottom, done: () => this.busy.set(false) });
  }
}