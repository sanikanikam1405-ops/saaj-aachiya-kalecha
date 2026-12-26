import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

interface Payment {
  _id: string;
  order: {
    _id: string;
    orderStatus: string;
    totalAmount: number;
    createdAt: string;
  } | string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  referenceNumber?: string;
  createdAt: string;
}

interface PaymentsResponse {
  success: boolean;
  total: number;
  payments: Payment[];
}

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.css']
})
export class PaymentsComponent implements OnInit {
  payments: Payment[] = [];
  loading = false;
  errorMessage = '';

  private readonly apiUrl =
    'https://saaj-aaichya-kalecha-backend.onrender.com/api/payments/my-payments';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    const token = localStorage.getItem('token');
    this.errorMessage = '';

    if (!token) {
      this.payments = [];
      this.errorMessage = 'Please log in to view your payments.';
      return;
    }

    this.loading = true;

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<PaymentsResponse>(this.apiUrl, { headers }).subscribe({
      next: (response) => {
        this.payments = response.payments || [];
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load your payments.';
        this.loading = false;
      }
    });
  }

  orderId(order: Payment['order']): string {
    return typeof order === 'string' ? order : order?._id || '—';
  }
}