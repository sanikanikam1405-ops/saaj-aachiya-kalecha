import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-adminlayout',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  templateUrl: './adminlayout.component.html',
  styleUrl: './adminlayout.component.css'
})
export class AdminlayoutComponent {
  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  logout(): void {
    const token = localStorage.getItem('token');

    const finishLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.router.navigate(['/login']);
    };

    if (!token) {
      finishLogout();
      return;
    }

    this.http.post(
      'https://saaj-aaichya-kalecha-backend.onrender.com/api/auth/logout',
      {},
      {
        headers: new HttpHeaders({
          Authorization: `Bearer ${token}`
        })
      }
    ).subscribe({
      next: finishLogout,
      error: finishLogout
    });
  }
}