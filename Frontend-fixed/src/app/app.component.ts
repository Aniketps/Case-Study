import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'Theater Booking System';
  sidebarOpen = true;
  showAdminShell = false;

  constructor(private router: Router) {}

  ngOnInit() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      const url: string = e.urlAfterRedirects;
      // Show admin shell only for /admin routes
      this.showAdminShell = url.startsWith('/admin');
    });
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
}
