import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TheaterService } from '../../../../core/services/theater.service';
import { Theater } from '../../../../core/models/theater.model';

@Component({
  selector: 'app-theater-list',
  templateUrl: './theater-list.component.html',
  styleUrls: ['./theater-list.component.scss']
})
export class TheaterListComponent implements OnInit {
  theaters: Theater[] = [];
  loading = true;
  searchTerm = '';
  toastMsg = '';
  toastType: 'success' | 'error' = 'success';
  toastTrigger = 0;
  showConfirm = false;
  selectedId: number | null = null;

  constructor(private svc: TheaterService, public router: Router) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.svc.getAll(100).subscribe({
      next: res => { this.theaters = Object.values(res.data).flat(); this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  get filtered(): Theater[] {
    if (!this.searchTerm) return this.theaters;
    const t = this.searchTerm.toLowerCase();
    return this.theaters.filter(th =>
      th.theaterName.toLowerCase().includes(t) || th.city.toLowerCase().includes(t) || th.pinCode.includes(t)
    );
  }

  confirmDelete(id: number) { this.selectedId = id; this.showConfirm = true; }

  onDeleteConfirmed() {
    if (this.selectedId == null) return;
    this.svc.delete(this.selectedId).subscribe({
      next: () => {
        this.showConfirm = false;
        this.toastMsg = 'Theater deleted successfully';
        this.toastType = 'success'; this.toastTrigger++;
        this.load();
      },
      error: (err: any) => {
        this.showConfirm = false;
        this.toastMsg = err.message || 'Cannot delete theater'; this.toastType = 'error'; this.toastTrigger++;
      }
    });
  }
}
