import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

interface ApiDesign {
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
  designs: ApiDesign[];
}

interface DesignOption {
  id: string;
  name: string;
  image: string;
  description: string;
  category: string;
  price: number;
}

interface OrderResponse {
  success: boolean;
  message: string;
}

interface SavedUser {
  role?: string;
}

@Component({
  selector: 'app-design-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './design-details.component.html',
  styleUrls: ['./design-details.component.css']
})
export class DesignDetailsComponent implements OnInit {
  title = 'Our Designs';
  designs: DesignOption[] = [];
  selectedDesign: DesignOption | null = null;

  loading = true;
  errorMessage = '';
  orderMessage = '';
  orderError = '';
  placingOrderId: string | null = null;

  readonly fallbackImage = '/images/paithaniblouse.jpg';

  private readonly designsApiUrl =
    'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/designs';

  private readonly ordersApiUrl =
    'https://saaj-aaichya-kalecha-backend.onrender.com/api/orders';

  private readonly categoryTitles: Record<string, string> = {
    blouse: 'Blouse Designs',
    bridal: 'Bridal Blouse Designs',
    'aari-work': 'Aari Work Designs',
    kurti: 'Fancy Kurtis',
    kurtis: 'Fancy Kurtis',
    sleeves: 'Sleeve Designs',
    neck: 'Neck Designs'
  };

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const category = this.normalizeCategory(
        params.get('category') || 'bridal'
      );

      this.title = this.categoryTitles[category] || 'Our Designs';
      this.loadDesigns(category);
    });
  }

  private loadDesigns(category: string): void {
    this.loading = true;
    this.errorMessage = '';
    this.designs = [];
    this.closeImage();

    this.http.get<DesignsResponse>(this.designsApiUrl).subscribe({
      next: (response) => {
        this.designs = (response.designs || [])
          .filter(
            (design) =>
              design.status === 'active' &&
              this.normalizeCategory(design.category) === category
          )
          .map((design) => ({
            id: design._id,
            name: design.designName,
            image: design.image || this.fallbackImage,
            description:
              design.description || 'Beautiful boutique design.',
            category: design.category,
            price: design.price
          }));

        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          'Unable to load designs. Please try again.';
        this.loading = false;
      }
    });
  }

  private normalizeCategory(value: string): string {
    const normalized = value
      .toLowerCase()
      .trim()
      .replace(/[\s_]+/g, '-');

    const aliases: Record<string, string> = {
      aariwork: 'aari-work',
      'bridal-blouse': 'bridal',
      'fancy-kurti': 'kurti'
    };

    return aliases[normalized] || normalized;
  }

  placeOrder(design: DesignOption): void {
    this.orderMessage = '';
    this.orderError = '';

    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    let user: SavedUser = {};

    try {
      user = savedUser ? JSON.parse(savedUser) as SavedUser : {};
    } catch {
      user = {};
    }

    // Login नसेल किंवा customer account नसेल तर login page उघडेल.
    if (!token || user.role !== 'user') {
      this.router.navigate(['/login'], {
        queryParams: { role: 'user' }
      });
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.placingOrderId = design.id;

    this.http.post<OrderResponse>(
      this.ordersApiUrl,
      {
        items: [{ design: design.id, quantity: 1 }]
      },
      { headers }
    ).subscribe({
      next: (response) => {
        this.placingOrderId = null;
        this.orderMessage = response.message || 'Order placed successfully.';
        this.router.navigate(['/user/orders']);
      },
      error: (error) => {
        this.orderError =
          error.error?.message || 'Unable to place the order.';
        this.placingOrderId = null;
      }
    });
  }

  openImage(design: DesignOption): void {
    this.selectedDesign = design;
  }

  closeImage(): void {
    this.selectedDesign = null;
  }
}