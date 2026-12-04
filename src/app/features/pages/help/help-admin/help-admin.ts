import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-help-admin',
  imports: [SectionHeading, RouterLink],
  templateUrl: './help-admin.html',

})
export class HelpAdmin { }
