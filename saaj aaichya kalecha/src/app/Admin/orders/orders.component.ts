import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'completed'
  | 'cancelled';

interface Customer {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
}

interface OrderDesign {
  _id: string;
  designName: string;
  price: number;
}

interface OrderItem {
  design: OrderDesign;
  quantity: number;
  price: number;
}

interface AdminOrder {
  _id: string;
  customer: Customer;
  items: OrderItem[];
  totalAmount: number;
  orderStatus: OrderStatus;
  notes: string;
  createdAt: string;
}

interface OrdersResponse {
  success: boolean;
  total: number;
  orders: AdminOrder[];
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/orders';

  orders: AdminOrder[] = [];
  pendingStatus: Record<string, OrderStatus> = {};
  loading = false;
  errorMessage = '';
  successMessage = '';

  readonly statuses: OrderStatus[] = [
    'pending',
    'confirmed',
    'processing',
    'completed',
    'cancelled'
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    const headers = this.getAuthHeaders();

    if (!headers) {
      this.errorMessage = 'Please log in with an admin account.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.http.get<OrdersResponse>(this.apiUrl, { headers }).subscribe({
      next: (response) => {
        this.orders = response.orders;
        this.pendingStatus = {};

        for (const order of this.orders) {
          this.pendingStatus[order._id] = order.orderStatus;
        }

        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load orders.';
        this.loading = false;
      }
    });
  }

  updateStatus(order: AdminOrder): void {
    const headers = this.getAuthHeaders();

    if (!headers) {
      this.errorMessage = 'Please log in with an admin account.';
      return;
    }

    const orderStatus = this.pendingStatus[order._id];

    this.http
      .patch<{ success: boolean; message: string }>(
        `${this.apiUrl}/${order._id}/status`,
        { orderStatus },
        { headers }
      )
      .subscribe({
        next: (response) => {
          this.successMessage = response.message;
          this.errorMessage = '';
          this.loadOrders();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Unable to update order status.';
        }
      });
  }

  deleteOrder(order: AdminOrder): void {
    if (!window.confirm(`Delete order ${order._id}?`)) {
      return;
    }

    const headers = this.getAuthHeaders();

    if (!headers) {
      this.errorMessage = 'Please log in with an admin account.';
      return;
    }

    this.http
      .delete<{ success: boolean; message: string }>(
        `${this.apiUrl}/${order._id}`,
        { headers }
      )
      .subscribe({
        next: (response) => {
          this.successMessage = response.message;
          this.errorMessage = '';
          this.loadOrders();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Unable to delete the order.';
        }
      });
  }

  private getAuthHeaders(): HttpHeaders | null {
    const token = localStorage.getItem('token');

    if (!token) {
      return null;
    }

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }
}