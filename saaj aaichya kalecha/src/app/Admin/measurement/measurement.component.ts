import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-measurement',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './measurement.component.html',
  styleUrl: './measurement.component.css'
})
export class MeasurementComponent implements OnInit {
  measurements: Record<string, any>[] = [];
  columns: string[] = [];
  loading = false;
  message = '';
  isError = false;

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/measurements';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadMeasurements();
  }

  loadMeasurements(): void {
    const token = localStorage.getItem('token');

    if (!token) {
      this.showError('Please login as admin first.');
      return;
    }

    this.loading = true;
    this.message = '';
    this.isError = false;

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<any>(this.apiUrl, { headers }).subscribe({
      next: (response) => {
        const list =
          response.measurements ??
          response.records ??
          response.data ??
          [];

        this.measurements = Array.isArray(list) ? list : [];

        this.columns = this.measurements.length
          ? Object.keys(this.measurements[0]).filter(
              (key) => key !== '__v'
            )
          : [];

        this.loading = false;

        if (!this.measurements.length) {
          this.message = 'No measurements have been saved yet.';
        }
      },
      error: (error) => {
        this.loading = false;
        this.showError(
          error.error?.message || 'Unable to load measurements.'
        );
      }
    });
  }

  displayValue(value: any): string {
    if (value === null || value === undefined || value === '') {
      return '—';
    }

    if (typeof value === 'object') {
      return value.fullName || value.name || value.email || value._id ||
        JSON.stringify(value);
    }

    return String(value);
  }

  private showError(text: string): void {
    this.message = text;
    this.isError = true;
  }
}