import { TestBed } from '@angular/core/testing';
import { LotEdit, isValidStrictIsoDate } from './lot-edit';
import { Api } from '../../../../api/api';
import { MessageService } from 'primeng/api';
import { MockApi, MockMessageService } from '../../../../shared/utils/test-helpers';

describe('LotEdit', () => {
  let component: LotEdit;
  let mockApi: MockApi;
  let mockMessageService: MockMessageService;

  beforeEach(async () => {
    mockApi = new MockApi();
    mockMessageService = new MockMessageService();

    mockApi.invoke$Response.mockImplementation((fn: any) => {
      if (fn && (fn.name === 'supplierGetall' || fn.toString().includes('supplierGetall'))) {
        return Promise.resolve({
          body: {
            type: 'success',
            listSuppliers: [
              { idSupplier: 's1', name: 'Farmacéutica Andina', ruc: '20501234567', status: 'activo' }
            ]
          }
        });
      }
      return Promise.resolve({ body: { type: 'success', listMessage: ['Lote actualizado correctamente.'] } });
    });

    await TestBed.configureTestingModule({
      imports: [LotEdit],
      providers: [
        { provide: Api, useValue: mockApi },
        { provide: MessageService, useValue: mockMessageService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(LotEdit);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('lote', {
      idLot: 'l1',
      code: 'LOT-001',
      expirationDate: '2027-01-15',
      purchasePrice: '12.50',
      currentStock: 20,
      productName: 'Paracetamol 500mg',
      idSupplier: 's1',
      supplierName: 'Farmacéutica Andina'
    });
    fixture.detectChanges();
  });

  it('should validate strict calendar dates', () => {
    expect(isValidStrictIsoDate('2026-02-28')).toBe(true);
    expect(isValidStrictIsoDate('2026-02-30')).toBe(false);
    expect(isValidStrictIsoDate('15-01-2027')).toBe(false);
  });

  it('should reject invalid expirationDate before calling API', async () => {
    component.expirationDate.set('2026-02-30');
    await component.onGuardar();

    expect(component.error()).toContain('no es válida');
    expect(mockApi.invoke$Response).toHaveBeenCalledTimes(1); // solo supplierGetall
  });

  it('should call lotUpdate without currentStock when form is valid', async () => {
    let saved = false;
    component.guardado.subscribe(() => (saved = true));

    component.code.set('LOT-001-EDIT');
    component.expirationDate.set('2027-03-10');
    component.purchasePrice.set('15.20');

    await component.onGuardar();

    expect(saved).toBe(true);
    expect(mockMessageService.add).toHaveBeenCalled();
    const lastCall = mockApi.invoke$Response.mock.calls.at(-1);
    expect(lastCall?.[1]?.body).toEqual({
      idLot: 'l1',
      code: 'LOT-001-EDIT',
      expirationDate: '2027-03-10',
      purchasePrice: 15.2,
      idSupplier: 's1'
    });
  });
});
