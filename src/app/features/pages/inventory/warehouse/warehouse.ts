import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LotGetall } from '../../lot/lot-getall/lot-getall';

@Component({
  selector: 'app-warehouse',
  imports: [RouterLink, LotGetall],
  templateUrl: './warehouse.html',
})
export class Warehouse {}
