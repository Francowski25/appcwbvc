import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotificationLink } from './notification-link';

describe('NotificationLink', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [NotificationLink],
    providers: [provideRouter([])],
  }));

  function anchor(notice: { type: string; productName?: string; lotCode?: string; idProduct?: string }) {
    const fixture = TestBed.createComponent(NotificationLink);
    fixture.componentRef.setInput('notice', notice);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('a') as HTMLAnchorElement | null;
  }

  it('busca el producto de la alerta de stock', () => {
    const href = new URL(anchor({ type: 'STOCK_MINIMO', productName: 'Calcio + D' })!.href);
    expect(href.pathname).toBe('/admin/alertas');
    expect(href.searchParams.get('buscar')).toBe('Calcio + D');
  });

  for (const type of ['POR_VENCER', 'VENCIDO']) {
    it('abre el lote para ' + type, () => {
      const href = new URL(anchor({ type, lotCode: 'A/7', idProduct: '5' })!.href);
      expect(href.pathname).toBe('/admin/inventory/lots');
      expect(href.searchParams.get('buscar')).toBe('A/7');
      expect(href.searchParams.get('producto')).toBe('5');
    });
  }

  it('omite el enlace para un aviso sin destino conocido', () => {
    expect(anchor({ type: 'OTRO' })).toBeNull();
  });
});
