import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

interface TrackingOrder {
  _id: string;
  items: {
    design: {
      designName: string;
    } | null;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
}

interface OrdersResponse {
  success: boolean;
  total: number;
  orders: TrackingOrder[];
}

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tracking.component.html',
  styleUrls: ['./tracking.component.css']
})
export class TrackingComponent implements OnInit {
  orders: TrackingOrder[] = [];
  loading = false;
  errorMessage = '';

  readonly statusSteps = [
    'pending',
    'confirmed',
    'processing',
    'completed'
  ];

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/orders/my-orders';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadTracking();
  }

  loadTracking(): void {
    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please log in to track your orders.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<OrdersResponse>(this.apiUrl, { headers }).subscribe({
      next: (response) => {
        this.orders = response.orders || [];
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load order tracking.';
        this.loading = false;
      }
    });
  }

  isStepComplete(status: string, stepIndex: number): boolean {
    if (status === 'cancelled') {
      return false;
    }

    return this.statusSteps.indexOf(status) >= stepIndex;
  }

  isCurrentStep(status: string, step: string): boolean {
    return status === step;
  }
}