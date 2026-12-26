import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

interface OrderReport {
  _id: string;
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
  customer?: {
    fullName?: string;
    email?: string;
  } | string;
}

interface PaymentReport {
  amount: number;
  paymentStatus: string;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  totalUsers = 0;
  totalOrders = 0;
  pendingOrders = 0;
  paidRevenue = 0;
  recentOrders: OrderReport[] = [];

  loading = false;
  errorMessage = '';

  private readonly usersUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/users';
  private readonly ordersUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/orders';
  private readonly paymentsUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/payments';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please log in as Admin.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<any>(this.usersUrl, { headers }).subscribe({
      next: (response) => {
        this.totalUsers = response.totalUsers ?? response.users?.length ?? 0;
      },
      error: () => {
        this.errorMessage = 'Unable to load user report.';
      }
    });

    this.http.get<any>(this.ordersUrl, { headers }).subscribe({
      next: (response) => {
        const orders: OrderReport[] = response.orders || [];
        this.totalOrders = response.total ?? orders.length;
        this.pendingOrders = orders.filter(
          (order) => order.orderStatus === 'pending'
        ).length;

        this.recentOrders = [...orders]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          )
          .slice(0, 5);

        this.finishLoading();
      },
      error: () => {
        this.errorMessage = 'Unable to load order report.';
        this.finishLoading();
      }
    });

    this.http.get<any>(this.paymentsUrl, { headers }).subscribe({
      next: (response) => {
        const payments: PaymentReport[] = response.payments || [];
        this.paidRevenue = payments
          .filter((payment) => payment.paymentStatus === 'paid')
          .reduce((sum, payment) => sum + payment.amount, 0);
      },
      error: () => {
        this.errorMessage = 'Unable to load payment report.';
      }
    });
  }

  private finishLoading(): void {
    this.loading = false;
  }

  customerName(customer: OrderReport['customer']): string {
    if (!customer) return 'Customer';
    return typeof customer === 'string'
      ? 'Customer'
      : customer.fullName || customer.email || 'Customer';
  }
}