import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-userslayout',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  templateUrl: './userslayout.component.html',
  styleUrls: ['./userslayout.component.css']
})
export class UserslayoutComponent {
  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  logout(): void {
    const token = localStorage.getItem('token');

    if (!token) {
      this.finishLogout();
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.post(
      'https://saaj-aaichya-kalecha-backend.onrender.com/api/auth/logout',
      {},
      { headers }
    ).subscribe({
      next: () => this.finishLogout(),
      error: () => this.finishLogout()
    });
  }

  private finishLogout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}