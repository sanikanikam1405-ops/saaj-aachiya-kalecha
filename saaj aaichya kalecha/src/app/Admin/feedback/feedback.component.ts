import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

interface Feedback {
  _id: string;
  customer: {
    fullName: string;
    email: string;
  } | null;
  rating: number;
  message: string;
  createdAt: string;
}

interface FeedbackResponse {
  success: boolean;
  total: number;
  feedback: Feedback[];
}

@Component({
  selector: 'app-admin-feedback',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './feedback.component.html',
  styleUrls: ['./feedback.component.css']
})
export class FeedbackComponent implements OnInit {
  feedbackList: Feedback[] = [];
  loading = false;
  errorMessage = '';

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin/feedback';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadFeedback();
  }

  loadFeedback(): void {
    const token = localStorage.getItem('token');
    this.errorMessage = '';

    if (!token) {
      this.feedbackList = [];
      this.errorMessage = 'Please log in as Admin.';
      return;
    }

    this.loading = true;

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<FeedbackResponse>(this.apiUrl, { headers }).subscribe({
      next: (response) => {
        this.feedbackList = response.feedback || [];
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load feedback.';
        this.loading = false;
      }
    });
  }
}