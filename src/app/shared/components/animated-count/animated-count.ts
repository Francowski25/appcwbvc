import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
  untracked,
} from '@angular/core';

@Component({
  selector: 'app-animated-count',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template:
    '<span aria-hidden="true">{{ formatter().format(display()) }}</span><span class="sr-only">{{ formatter().format(value()) }}</span>',
})
export class AnimatedCount {
  value = input.required<number>();
  digits = input(0);
  display = signal(0);
  formatter = computed(
    () =>
      new Intl.NumberFormat('es-PE', {
        minimumFractionDigits: this.digits(),
        maximumFractionDigits: this.digits(),
      }),
  );
  constructor() {
    effect((onCleanup) => {
      const target = Number(this.value()) || 0;
      const start = untracked(this.display);
      if (
        typeof requestAnimationFrame !== 'function' ||
        typeof matchMedia !== 'function' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        this.display.set(target);
        return;
      }
      const time = performance.now();
      let frame = 0;
      const update = (now: number) => {
        const progress = Math.min(1, (now - time) / 180);
        this.display.set(start + (target - start) * progress);
        if (progress < 1) frame = requestAnimationFrame(update);
      };
      frame = requestAnimationFrame(update);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
}
