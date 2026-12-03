import { TestBed } from '@angular/core/testing';
import { NotificationSidebar, NotificationFilterState } from './notification-sidebar';

describe('NotificationSidebar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationSidebar]
    }).compileComponents();
  });

  it('should emit filters on type, readState and valid date range', () => {
    const fixture = TestBed.createComponent(NotificationSidebar);
    const comp = fixture.componentInstance;

    const emitted: NotificationFilterState[] = [];
    comp.filtersChange.subscribe(v => emitted.push(v));

    comp.onTypeSelect('POR_VENCER');
    comp.onReadSelect('UNREAD');
    comp.dateFrom.set('2026-11-01');
    comp.dateTo.set('2026-11-30');
    comp.onDateChange();

    expect(emitted.at(-1)).toEqual({
      query: '',
      type: 'POR_VENCER',
      readState: 'UNREAD',
      dateFrom: '2026-11-01',
      dateTo: '2026-11-30'
    });
  });

  it('should block inverted date range with dateError', () => {
    const fixture = TestBed.createComponent(NotificationSidebar);
    const comp = fixture.componentInstance;

    let count = 0;
    comp.filtersChange.subscribe(() => count++);

    comp.dateFrom.set('2026-12-10');
    comp.dateTo.set('2026-12-01');
    comp.onDateChange();

    expect(comp.dateError()).toContain('no puede ser mayor');
    expect(count).toBe(0);
  });
});
