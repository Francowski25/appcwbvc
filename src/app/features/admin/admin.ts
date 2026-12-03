import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './layout/sidebar/sidebar';
import { Navbar } from './layout/navbar/navbar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Drawer } from '../../shared/components/drawer/drawer';
import { NotificationService } from '../../services/notification.service';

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
  styleUrl: './admin.css',
})
export class Admin implements OnInit {
  private readonly notificationService = inject(NotificationService);

  ngOnInit(): void {
    void this.notificationService.cargarResumenLogin(true);
  }
}