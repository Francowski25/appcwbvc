import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LotGetall } from '../../lot/lot-getall/lot-getall';
import { Warehouse } from './warehouse';

@Component({ selector: 'app-lots', template: '' })
class LotsStub { readonly embedded = input(false); }

describe('Warehouse', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Warehouse],
      providers: [provideRouter([])],
    }).overrideComponent(Warehouse, {
      remove: { imports: [LotGetall] },
      add: { imports: [LotsStub] },
    }).compileComponents();
  });

  it('shows the reusable lot inventory and a link to the real movement form', () => {
    const fixture = TestBed.createComponent(Warehouse);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('app-lots')).not.toBeNull();
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/admin/inventory/movements?nuevo=1');
  });
});
