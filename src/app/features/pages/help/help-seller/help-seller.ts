import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { AuthService } from '../../../../core/services/auth.service';
import { normalizeRole } from '../../../../core/guard/role.guard';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-help-seller',
  imports: [SectionHeading, RouterLink],
  templateUrl: './help-seller.html',

})
export class HelpSeller {
  private readonly auth = inject(AuthService);
  readonly pharmacy = computed(() => normalizeRole(this.auth.currentUser()?.role) === 'quimico');
}
