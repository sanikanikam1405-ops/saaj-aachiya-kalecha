import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface RegisterResponse {
  success: boolean;
  message: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    mobile: string;
    address: string;
    role: string;
  };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  fullName = '';
  email = '';
  mobile = '';
  password = '';
  confirmPassword = '';
  address = '';
  agreeTerms = false;

  message = '';
  isError = false;
  loading = false;

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/auth/register';

  constructor(private http: HttpClient) {}

  register(): void {
    this.message = '';
    this.isError = false;

    if (this.password.length < 8) {
      this.isError = true;
      this.message = 'Password must contain at least 8 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.isError = true;
      this.message = 'Passwords do not match.';
      return;
    }

    if (!this.agreeTerms) {
      this.isError = true;
      this.message = 'Please accept Terms & Conditions.';
      return;
    }

    this.loading = true;

    this.http.post<RegisterResponse>(this.apiUrl, {
      fullName: this.fullName.trim(),
      email: this.email.trim().toLowerCase(),
      mobile: this.mobile.trim(),
      password: this.password,
      confirmPassword: this.confirmPassword,
      address: this.address.trim()
    }).subscribe({
      next: (response) => {
        this.message = response.message || 'Registration successful. Please log in.';
        this.isError = false;
        this.loading = false;
      },
      error: (error) => {
        this.message =
          error.error?.message || 'Registration failed. Please try again.';
        this.isError = true;
        this.loading = false;
      }
    });
  }
}