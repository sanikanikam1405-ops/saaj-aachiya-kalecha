import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

interface DashboardUser {
  fullName?: string;
  email?: string;
  role?: string;
}

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  userName = 'Customer';

  ngOnInit(): void {
    const savedUser = localStorage.getItem('user');

    if (savedUser) {
      try {
        const user: DashboardUser = JSON.parse(savedUser);
        this.userName = user.fullName || 'Customer';
      } catch {
        this.userName = 'Customer';
      }
    }
  }
}