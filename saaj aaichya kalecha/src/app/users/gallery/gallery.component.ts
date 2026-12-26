import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.css']
})
export class GalleryComponent implements OnInit {
  designs: Design[] = [];
  loading = false;
  errorMessage = '';
  searchTerm = '';

  readonly fallbackImage = '/images/paithaniblouse.jpg';
  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/designs';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadGallery();
  }

  get filteredDesigns(): Design[] {
    const query = this.searchTerm.trim().toLowerCase();

    if (!query) {
      return this.designs;
    }

    return this.designs.filter((design) =>
      `${design.designName} ${design.category} ${design.description}`
        .toLowerCase()
        .includes(query)
    );
  }

  loadGallery(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<DesignsResponse>(this.apiUrl).subscribe({
      next: (response) => {
        this.designs = (response.designs || []).filter(
          (design) => design.status === 'active'
        );
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load the gallery.';
        this.loading = false;
      }
    });
  }

  categoryPath(category: string): string {
    return category.trim().toLowerCase().replace(/[\s_]+/g, '-');
  }
}