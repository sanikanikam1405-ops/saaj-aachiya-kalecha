import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-admin-payment',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent implements OnInit {
  payments: any[] = [];
  loading = false;
  errorMessage = '';
  message = '';

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/payments';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`
    });
  }

  loadPayments(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<any>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        this.payments = response.payments || [];
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load payments.';
        this.loading = false;
      }
    });
  }

  updateStatus(payment: any, paymentStatus: string): void {
    this.message = '';
    this.errorMessage = '';

    this.http.patch<any>(
      `${this.apiUrl}/${payment._id}/status`,
      { paymentStatus },
      { headers: this.getHeaders() }
    ).subscribe({
      next: (response) => {
        this.message = response.message || 'Payment status updated.';
        this.loadPayments();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to update payment status.';
      }
    });
  }
}