import { Component } from '@angular/core';
import { RouterOutlet } from "@angular/router";
import { Sidebar } from '../../layout/seller/sidebar/sidebar';
import { Navbar } from '../../layout/seller/navbar/navbar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Drawer } from '../../shared/components/drawer/drawer';

@Component({
  selector: 'app-seller',
  imports: [
    RouterOutlet,
    Sidebar,
    Navbar,
    ToastModule,
    ConfirmDialogModule,
    Drawer
  ],
  templateUrl: './seller.html',

})
export class Seller { }
