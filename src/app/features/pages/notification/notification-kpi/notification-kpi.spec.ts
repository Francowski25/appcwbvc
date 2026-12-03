import { TestBed } from '@angular/core/testing';
import { NotificationKpi } from './notification-kpi';

describe('NotificationKpi', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationKpi]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(NotificationKpi);
    fixture.componentRef.setInput('total', 5);
    fixture.componentRef.setInput('noLeidas', 2);
    fixture.componentRef.setInput('porVencer', 2);
    fixture.componentRef.setInput('vencidas', 1);
    fixture.componentRef.setInput('stockMinimo', 2);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
