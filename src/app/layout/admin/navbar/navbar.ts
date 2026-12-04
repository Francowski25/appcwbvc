import { WorkspaceSearch } from '../../../shared/components/workspace-search/workspace-search';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LayoutService } from '../../../core/services/layout.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-navbar',
  imports: [FormsModule, WorkspaceSearch],
  templateUrl: './navbar.html',

})
export class Navbar {
  layout = inject(LayoutService);
  notificationService = inject(NotificationService);
}