import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface UserProfile {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  address: string;
  role: string;
}

interface ProfileResponse {
  success: boolean;
  message: string;
  user: UserProfile;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profile: UserProfile | null = null;

  form = {
    fullName: '',
    mobile: '',
    address: ''
  };

  loading = false;
  saving = false;
  message = '';
  isError = false;

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/auth/profile';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  loadProfile(): void {
    this.loading = true;
    this.message = '';
    this.isError = false;

    this.http.get<ProfileResponse>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        this.profile = response.user;
        this.form = {
          fullName: response.user.fullName || '',
          mobile: response.user.mobile || '',
          address: response.user.address || ''
        };
        this.loading = false;
      },
      error: (error) => {
        this.message =
          error.error?.message || 'Unable to load profile. Please log in again.';
        this.isError = true;
        this.loading = false;
      }
    });
  }

  updateProfile(): void {
    this.message = '';
    this.isError = false;
    this.saving = true;

    const body = {
      fullName: this.form.fullName.trim(),
      mobile: this.form.mobile.trim(),
      address: this.form.address.trim()
    };

    this.http.put<ProfileResponse>(this.apiUrl, body, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        this.profile = response.user;
        this.form = {
          fullName: response.user.fullName || '',
          mobile: response.user.mobile || '',
          address: response.user.address || ''
        };
        this.message = response.message || 'Profile updated successfully.';
        this.isError = false;
        this.saving = false;
      },
      error: (error) => {
        this.message = error.error?.message || 'Unable to update profile.';
        this.isError = true;
        this.saving = false;
      }
    });
  }
}