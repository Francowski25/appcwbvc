import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../../layout/admin/sidebar/sidebar';
import { Navbar } from '../../layout/admin/navbar/navbar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Drawer } from '../../shared/components/drawer/drawer';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-admin',
  imports: [
    RouterOutlet,
    Sidebar,
    Navbar,
    ToastModule,
    ConfirmDialogModule,
    Drawer
  ],
  templateUrl: './admin.html',

})
export class Admin implements OnInit {
  private readonly notificationService = inject(NotificationService);

  ngOnInit(): void {
    void this.notificationService.cargarResumenLogin(true);
  }
}