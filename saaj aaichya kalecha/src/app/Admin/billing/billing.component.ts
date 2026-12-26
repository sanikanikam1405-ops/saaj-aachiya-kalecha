import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';

interface OrderItem {
  design?: {
    designName?: string;
  } | string;
  quantity: number;
}

interface OrderRecord {
  _id: string;
  customer?: {
    fullName?: string;
    email?: string;
  } | string;
  items: OrderItem[];
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
}

interface PaymentRecord {
  order: {
    _id: string;
  } | string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
}

interface BillingRow {
  orderId: string;
  customerName: string;
  items: string;
  totalAmount: number;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
}

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './billing.component.html',
  styleUrls: ['./billing.component.css']
})
export class BillingComponent implements OnInit {
  rows: BillingRow[] = [];
  totalBilled = 0;
  totalReceived = 0;
  totalPending = 0;
  loading = false;
  errorMessage = '';

  private readonly ordersUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/orders';
  private readonly paymentsUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/payments';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadBilling();
  }

  loadBilling(): void {
    const token = localStorage.getItem('token');
    this.errorMessage = '';

    if (!token) {
      this.errorMessage = 'Please log in as Admin.';
      return;
    }

    this.loading = true;

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    forkJoin({
      ordersResponse: this.http.get<any>(this.ordersUrl, { headers }),
      paymentsResponse: this.http.get<any>(this.paymentsUrl, { headers })
    }).subscribe({
      next: ({ ordersResponse, paymentsResponse }) => {
        const orders: OrderRecord[] = ordersResponse.orders || [];
        const payments: PaymentRecord[] = paymentsResponse.payments || [];

        const paymentsByOrder = new Map<string, PaymentRecord>();

        for (const payment of payments) {
          paymentsByOrder.set(this.getOrderId(payment.order), payment);
        }

        this.rows = orders.map((order) => {
          const payment = paymentsByOrder.get(order._id);

          return {
            orderId: order._id,
            customerName: this.getCustomerName(order.customer),
            items: this.getItemsSummary(order.items || []),
            totalAmount: order.totalAmount || 0,
            orderStatus: order.orderStatus || 'pending',
            paymentMethod: payment?.paymentMethod || '—',
            paymentStatus: payment?.paymentStatus || 'not recorded',
            createdAt: order.createdAt
          };
        });

        this.totalBilled = this.rows.reduce(
          (sum, row) => sum + row.totalAmount,
          0
        );

        this.totalReceived = payments
          .filter((payment) => payment.paymentStatus === 'paid')
          .reduce((sum, payment) => sum + payment.amount, 0);

        this.totalPending = payments
          .filter((payment) => payment.paymentStatus === 'pending')
          .reduce((sum, payment) => sum + payment.amount, 0);

        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load billing records.';
        this.loading = false;
      }
    });
  }

  private getOrderId(order: PaymentRecord['order']): string {
    return typeof order === 'string' ? order : order?._id || '';
  }

  private getCustomerName(customer: OrderRecord['customer']): string {
    if (!customer) return 'Customer';

    return typeof customer === 'string'
      ? 'Customer'
      : customer.fullName || customer.email || 'Customer';
  }

  private getItemsSummary(items: OrderItem[]): string {
    return items
      .map((item) => {
        const name =
          typeof item.design === 'string'
            ? 'Design'
            : item.design?.designName || 'Design';

        return `${name} × ${item.quantity}`;
      })
      .join(', ');
  }
}