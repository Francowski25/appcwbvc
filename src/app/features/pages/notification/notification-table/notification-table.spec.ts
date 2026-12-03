import { TestBed } from '@angular/core/testing';
import { NotificationTable } from './notification-table';

describe('NotificationTable', () => {
  it('should create and paginate notifications', () => {
    TestBed.configureTestingModule({ imports: [NotificationTable] });
    const fixture = TestBed.createComponent(NotificationTable);
    const comp = fixture.componentInstance;

    fixture.componentRef.setInput('notifications', [
      { idNotification: '1', type: 'POR_VENCER', title: 'A' },
      { idNotification: '2', type: 'VENCIDO', title: 'B' },
      { idNotification: '3', type: 'STOCK_MINIMO', title: 'C' }
    ]);
    comp.filasPorPagina.set(2);

    expect(comp.paginadas().length).toBe(2);
    expect(comp.formatIsoDate('2026-12-02')).toBe('02/12/2026');
    expect(comp.getTypeBadge('VENCIDO').label).toBe('Vencido');
  });
});
