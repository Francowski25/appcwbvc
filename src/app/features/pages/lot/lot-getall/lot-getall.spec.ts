import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LotGetall } from './lot-getall';
import { Api } from '../../../../api/api';
import { MessageService } from 'primeng/api';
import { MockApi, MockMessageService } from '../../../../shared/utils/test-helpers';
import { vi } from 'vitest';

describe('LotGetall', () => {
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let component: LotGetall;
  let mockApi: MockApi;
  let mockMessageService: MockMessageService;

  beforeEach(async () => {
    params = new BehaviorSubject(convertToParamMap({}));
    mockApi = new MockApi();
    mockMessageService = new MockMessageService();

    mockApi.invoke$Response.mockImplementation((fn: any) => {
      if (fn && (fn.name === 'lotGetall' || fn.toString().includes('lotGetall'))) {
        return Promise.resolve({
          body: {
            type: 'success',
            listLots: [
              { idLot: '1', idProduct: 'p1', productName: 'Paracetamol', code: 'L1', supplierName: 'Prov A', expirationStatus: 'Vigente', currentStock: 10, purchasePrice: 100, isLowStock: true },
              { idLot: '2', idProduct: 'p2', productName: 'Ibuprofeno', code: 'L2', supplierName: 'Prov B', expirationStatus: 'Por vencer', currentStock: 0, purchasePrice: 50, isLowStock: false }
            ]
          }
        });
      }
      if (fn && (fn.name === 'lotQuickSearch' || fn.toString().includes('lotQuickSearch'))) {
        return Promise.resolve({
          body: {
            type: 'success',
            listLots: [
              { idLot: '1', idProduct: 'p1', productName: 'Paracetamol', code: 'L1', supplierName: 'Prov A', expirationStatus: 'Vigente', currentStock: 10, purchasePrice: 100, isLowStock: true }
            ]
          }
        });
      }
      return Promise.resolve({ body: { type: 'success' } });
    });

    await TestBed.configureTestingModule({
      imports: [LotGetall],
      providers: [
        { provide: ActivatedRoute, useValue: { queryParamMap: params } },
        { provide: Api, useValue: mockApi },
        { provide: MessageService, useValue: mockMessageService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(LotGetall);
    component = fixture.componentInstance;
  });

  it('cambia de lote al abrir otra notificación en la misma pantalla', () => {
    params.next(convertToParamMap({ producto: 'p1', buscar: 'L1' }));
    component.ngOnInit();
    component.lotes.set([{ idProduct: 'p1', code: 'L1' }, { idProduct: 'p1', code: 'L2' }]);
    expect(component.filtrados().map(lot => lot.code)).toEqual(['L1']);
    params.next(convertToParamMap({ producto: 'p1', buscar: 'L2' }));
    expect(component.filtrados().map(lot => lot.code)).toEqual(['L2']);
  });

  it('should create and load lotes', async () => {
    component.ngOnInit();
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(component.loading()).toBe(false);
    expect(component.lotes().length).toBe(2);
    expect(component.totalLotes()).toBe(2);
    expect(component.optimos()).toBe(1);
    expect(component.porVencer()).toBe(1);
    expect(component.agotados()).toBe(1);
    expect(component.valorAlmacen()).toBe(1000);
    expect(component.proveedores()).toEqual([
      { name: 'Prov A', count: 1 },
      { name: 'Prov B', count: 1 }
    ]);
    expect(component.estados()).toEqual([
      { name: 'Vigente', count: 1 },
      { name: 'Por vencer', count: 1 }
    ]);
  });

  it('should filter lots by search input and dropdown selects', async () => {
    component.ngOnInit();
    await new Promise(resolve => setTimeout(resolve, 100));

    component.onBusqueda('L1');
    expect(component.filtrados().length).toBe(1);

    component.onBusqueda('');
    component.onProveedorChange('Prov B');
    expect(component.filtrados().length).toBe(1);

    component.onEstadoChange('Vigente');
    expect(component.filtrados().length).toBe(0);
  });

  it('should handle API failures', async () => {
    mockApi.invoke$Response.mockResolvedValue({
      body: {
        type: 'error',
        listMessage: ['Server issue']
      }
    });

    component.ngOnInit();
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(component.error()).toBe('Server issue');
  });

  it('should handle API rejection', async () => {
    mockApi.invoke$Response.mockRejectedValue(new Error('Network offline'));

    component.ngOnInit();
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(component.error()).toBe('Error al cargar lotes.');
  });

  it('should run quick search and open edit modal', async () => {
    component.ngOnInit();
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(component.stockMinimo()).toBe(1);

    component.onConsultaRapidaChange('LOW_STOCK');
    await new Promise(resolve => setTimeout(resolve, 100));
    expect(component.filtrados().length).toBe(1);
    expect(component.filtrados()[0].code).toBe('L1');

    component.onEditar(component.lotes()[0]);
    expect(component.showEditDialog()).toBe(true);
    expect(component.selectedLot().code).toBe('L1');
  });
});
