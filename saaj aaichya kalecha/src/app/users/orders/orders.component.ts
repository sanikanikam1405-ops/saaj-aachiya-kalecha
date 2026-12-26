import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

interface UserOrderItem {
  design: {
    designName: string;
    price: number;
  } | null;
  quantity: number;
  price: number;
}

interface UserOrder {
  _id: string;
  items: UserOrderItem[];
  totalAmount: number;
  orderStatus: string;
  notes: string;
  createdAt: string;
}

interface OrdersResponse {
  success: boolean;
  total: number;
  orders: UserOrder[];
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
  orders: UserOrder[] = [];
  loading = false;
  errorMessage = '';

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/orders/my-orders';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    const token = localStorage.getItem('token');

    this.errorMessage = '';

    if (!token) {
      this.orders = [];
      this.errorMessage = 'Please log in with your customer account.';
      return;
    }

    this.loading = true;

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
          error.error?.message || 'Unable to load your orders.';
        this.loading = false;
      }
    });
  }
}