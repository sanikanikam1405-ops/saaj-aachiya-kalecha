import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Design {
  _id: string;
  designName: string;
  category: string;
  description: string;
  price: number;
  image: string;
  status: string;
}

interface DesignListResponse {
  success: boolean;
  total: number;
  designs: Design[];
}

interface DesignResponse {
  success: boolean;
  message: string;
  design: Design;
}

@Component({
  selector: 'app-design',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './design.component.html',
  styleUrls: ['./design.component.css']
})
export class DesignComponent implements OnInit {
  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/designs';

  designs: Design[] = [];
  loading = false;
  saving = false;
  editingId: string | null = null;
  errorMessage = '';
  successMessage = '';

  form = {
    designName: '',
    category: '',
    description: '',
    price: 0,
    image: '',
    status: 'active'
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadDesigns();
  }

  loadDesigns(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<DesignListResponse>(this.apiUrl).subscribe({
      next: (response) => {
        this.designs = response.designs;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load designs.';
        this.loading = false;
      }
    });
  }

  saveDesign(): void {
    this.errorMessage = '';
    this.successMessage = '';

    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please log in as an admin before saving designs.';
      return;
    }

    this.saving = true;

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    const request = this.editingId
      ? this.http.put<DesignResponse>(
          `${this.apiUrl}/${this.editingId}`,
          this.form,
          { headers }
        )
      : this.http.post<DesignResponse>(
          this.apiUrl,
          this.form,
          { headers }
        );

    request.subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.saving = false;
        this.resetForm();
        this.loadDesigns();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to save the design.';
        this.saving = false;
      }
    });
  }

  editDesign(design: Design): void {
    this.editingId = design._id;
    this.form = {
      designName: design.designName,
      category: design.category,
      description: design.description || '',
      price: design.price,
      image: design.image || '',
      status: design.status || 'active'
    };

    this.errorMessage = '';
    this.successMessage = '';
  }

  deleteDesign(design: Design): void {
    if (!window.confirm(`Delete "${design.designName}"?`)) {
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please log in as an admin before deleting designs.';
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http
      .delete<{ success: boolean; message: string }>(
        `${this.apiUrl}/${design._id}`,
        { headers }
      )
      .subscribe({
        next: (response) => {
          this.successMessage = response.message;
          this.errorMessage = '';

          if (this.editingId === design._id) {
            this.resetForm();
          }

          this.loadDesigns();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Unable to delete the design.';
        }
      });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = {
      designName: '',
      category: '',
      description: '',
      price: 0,
      image: '',
      status: 'active'
    };
  }
}