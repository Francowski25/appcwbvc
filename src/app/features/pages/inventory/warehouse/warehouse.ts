import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LotGetall } from '../../lot/lot-getall/lot-getall';

@Component({
  selector: 'app-warehouse',
  imports: [SectionHeading, RouterLink, LotGetall],
  templateUrl: './warehouse.html',
})
export class Warehouse {}
