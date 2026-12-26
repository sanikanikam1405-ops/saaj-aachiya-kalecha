import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface FeedbackItem {
  _id: string;
  rating: number;
  message: string;
  createdAt: string;
}

interface FeedbackResponse {
  success: boolean;
  message?: string;
  feedback: FeedbackItem[] | FeedbackItem;
}

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './feedback.component.html',
  styleUrls: ['./feedback.component.css']
})
export class FeedbackComponent implements OnInit {
  rating = 5;
  messageText = '';
  feedbackList: FeedbackItem[] = [];
  loading = false;
  submitting = false;
  message = '';
  isError = false;

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/feedback';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadFeedback();
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`
    });
  }

  loadFeedback(): void {
    this.loading = true;

    this.http.get<any>(`${this.apiUrl}/my-feedback`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        this.feedbackList = response.feedback || [];
        this.loading = false;
      },
      error: (error) => {
        this.message = error.error?.message || 'Unable to load feedback.';
        this.isError = true;
        this.loading = false;
      }
    });
  }

  submitFeedback(): void {
    this.submitting = true;
    this.message = '';
    this.isError = false;

    this.http.post<FeedbackResponse>(
      this.apiUrl,
      {
        rating: this.rating,
        message: this.messageText.trim()
      },
      { headers: this.getHeaders() }
    ).subscribe({
      next: (response) => {
        this.message = response.message || 'Feedback submitted successfully.';
        this.isError = false;
        this.messageText = '';
        this.rating = 5;
        this.submitting = false;
        this.loadFeedback();
      },
      error: (error) => {
        this.message = error.error?.message || 'Unable to submit feedback.';
        this.isError = true;
        this.submitting = false;
      }
    });
  }
}