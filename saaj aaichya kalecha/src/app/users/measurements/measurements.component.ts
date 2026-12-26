import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Measurement {
  bust: number;
  waist: number;
  hip: number;
  shoulder: number;
  blouseLength: number;
  sleeveLength: number;
  armhole: number;
  frontNeckDepth: number;
  backNeckDepth: number;
  notes: string;
}

interface MeasurementResponse {
  success: boolean;
  message?: string;
  measurement: Measurement | null;
}

@Component({
  selector: 'app-measurements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './measurements.component.html',
  styleUrls: ['./measurements.component.css']
})
export class MeasurementsComponent implements OnInit {
  form: Measurement = this.emptyForm();
  loading = false;
  saving = false;
  message = '';
  isError = false;

  private readonly apiUrl =
    'https://saaj-aaichya-kalecha-backend.onrender.com/api/measurements/my-measurements';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadMeasurements();
  }

  private emptyForm(): Measurement {
    return {
      bust: 0,
      waist: 0,
      hip: 0,
      shoulder: 0,
      blouseLength: 0,
      sleeveLength: 0,
      armhole: 0,
      frontNeckDepth: 0,
      backNeckDepth: 0,
      notes: ''
    };
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  loadMeasurements(): void {
    this.loading = true;
    this.message = '';
    this.isError = false;

    this.http.get<MeasurementResponse>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        if (response.measurement) {
          this.form = { ...this.emptyForm(), ...response.measurement };
        }
        this.loading = false;
      },
      error: (error) => {
        this.message =
          error.error?.message || 'Unable to load measurements.';
        this.isError = true;
        this.loading = false;
      }
    });
  }

  saveMeasurements(): void {
    this.saving = true;
    this.message = '';
    this.isError = false;

    this.http.put<MeasurementResponse>(this.apiUrl, this.form, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        if (response.measurement) {
          this.form = { ...this.emptyForm(), ...response.measurement };
        }
        this.message = response.message || 'Measurements saved successfully.';
        this.saving = false;
      },
      error: (error) => {
        this.message =
          error.error?.message || 'Unable to save measurements.';
        this.isError = true;
        this.saving = false;
      }
    });
  }
}