import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Design {
  _id: string;
  designName: string;
  category: string;
  description: string;
  price: number;
  image: string;
  status: string;
}

interface DesignsResponse {
  success: boolean;
  total: number;
  designs: Design[];
}

@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './collection.component.html',
  styleUrls: ['./collection.component.css']
})
export class CollectionComponent implements OnInit {
  designs: Design[] = [];
  loading = true;
  errorMessage = '';

  readonly fallbackImage =
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http
      .get<DesignsResponse>('https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/designs')
      .subscribe({
        next: (response) => {
          this.designs = response.designs.filter(
            (design) => design.status === 'active'
          );
          this.loading = false;
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Designs load झाले नाहीत. पुन्हा प्रयत्न करा.';
          this.loading = false;
        }
      });
  }
}