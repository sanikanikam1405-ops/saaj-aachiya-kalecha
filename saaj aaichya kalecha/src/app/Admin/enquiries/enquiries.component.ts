import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

interface Enquiry {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  message: string;
  status: string;
  createdAt: string;
}

interface EnquiriesResponse {
  success: boolean;
  total: number;
  enquiries: Enquiry[];
}

@Component({
  selector: 'app-enquiries',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './enquiries.component.html',
  styleUrls: ['./enquiries.component.css']
})
export class EnquiriesComponent implements OnInit {
  enquiries: Enquiry[] = [];
  loading = false;
  errorMessage = '';

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/enquiries';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadEnquiries();
  }

  loadEnquiries(): void {
    const token = localStorage.getItem('token');
    this.errorMessage = '';

    if (!token) {
      this.enquiries = [];
      this.errorMessage = 'Please log in as Admin.';
      return;
    }

    this.loading = true;

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<EnquiriesResponse>(this.apiUrl, { headers }).subscribe({
      next: (response) => {
        this.enquiries = response.enquiries || [];
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load enquiries.';
        this.loading = false;
      }
    });
  }
}