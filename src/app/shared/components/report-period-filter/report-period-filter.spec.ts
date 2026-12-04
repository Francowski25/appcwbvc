import { TestBed } from '@angular/core/testing';
import { ReportPeriodFilter } from './report-period-filter';

describe('ReportPeriodFilter', () => {
  it('emite los cambios de fecha, la generación y la limpieza desde los controles', () => {
    const fixture = TestBed.createComponent(ReportPeriodFilter);
    fixture.componentRef.setInput('from', '2026-12-01');
    fixture.componentRef.setInput('to', '2026-12-04');
    const filter = fixture.componentInstance;
    const events: string[] = [];
    filter.from.subscribe(value => events.push(value));
    filter.to.subscribe(value => events.push(value));
    filter.generate.subscribe(() => events.push('generar'));
    filter.resetPeriod.subscribe(() => events.push('limpiar'));
    fixture.detectChanges();

    const panel = fixture.nativeElement as HTMLElement;
    const [start, end] = Array.from(panel.querySelectorAll('input'));
    start.value = '2026-11-01';
    start.dispatchEvent(new Event('change'));
    end.value = '2026-11-30';
    end.dispatchEvent(new Event('change'));
    const generate = panel.querySelector<HTMLButtonElement>('.period-actions button')!;
    generate.click();
    panel.querySelector<HTMLButtonElement>('.clear-filters')!.click();
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(generate.disabled).toBe(true);
    expect(events).toEqual(['2026-11-01', '2026-11-30', 'generar', 'limpiar']);
  });
});
