import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Api } from '../../../../api/api';
import { RolesPermissions } from './roles-permissions';

describe('RolesPermissions', () => {
  it('shows the counts returned by the users API', async () => {
    await TestBed.configureTestingModule({
      imports: [RolesPermissions],
      providers: [
        provideRouter([]),
        { provide: Api, useValue: {
          invoke$Response: async () => ({
            body: { type: 'success', listUsers: [{ role: 'administrador' }, { role: 'vendedor' }] },
          }),
        } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(RolesPermissions);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.counts()).toEqual({ administrador: 1, vendedor: 1 });
    expect(fixture.nativeElement.querySelector('table')).not.toBeNull();
  });
});
