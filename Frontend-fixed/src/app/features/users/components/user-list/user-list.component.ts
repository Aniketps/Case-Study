import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UsersListComponent implements OnInit {
  users: User[] = [];
  loading = true;
  searchTerm = '';
  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;
  showConfirm = false; selectedUserId: number | null = null;

  constructor(private userSvc: UserService, private router: Router) {}
  routeTo(path: string) { this.router.navigate([path]); }

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    // Backend returns paginated data: { data: User[], page, page_count, ... }
    this.userSvc.getUsersList(1).subscribe({
      next: res => { this.users = res.data ?? []; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  get filtered(): User[] {
    if (!this.searchTerm) return this.users;
    const t = this.searchTerm.toLowerCase();
    return this.users.filter(u =>
      u.firstName.toLowerCase().includes(t) ||
      u.lastName.toLowerCase().includes(t) ||
      u.contactNo.includes(t) ||
      u.city.toLowerCase().includes(t)
    );
  }

  confirmDelete(userId: number) { this.selectedUserId = userId; this.showConfirm = true; }

  onDeleteConfirmed() {
    if (this.selectedUserId == null) return;
    this.userSvc.delete(this.selectedUserId).subscribe({
      next: () => {
        this.showConfirm = false;
        this.toastMsg = 'User deleted successfully'; this.toastType = 'success'; this.toastTrigger++;
        this.load();
      },
      error: (err: any) => {
        this.showConfirm = false;
        this.toastMsg = err.message || 'Delete failed'; this.toastType = 'error'; this.toastTrigger++;
      }
    });
  }
}
