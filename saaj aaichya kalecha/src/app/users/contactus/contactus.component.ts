import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface EnquiryResponse {
  success: boolean;
  message: string;
}

@Component({
  selector: 'app-contactus',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contactus.component.html',
  styleUrls: ['./contactus.component.css']
})
export class ContactusComponent {
  form = {
    fullName: '',
    email: '',
    mobile: '',
    message: ''
  };

  submitting = false;
  feedbackMessage = '';
  isError = false;

  private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/enquiries';

  constructor(private http: HttpClient) {}

  submitEnquiry(): void {
    this.submitting = true;
    this.feedbackMessage = '';
    this.isError = false;

    this.http.post<EnquiryResponse>(this.apiUrl, {
      fullName: this.form.fullName.trim(),
      email: this.form.email.trim().toLowerCase(),
      mobile: this.form.mobile.trim(),
      message: this.form.message.trim()
    }).subscribe({
      next: (response) => {
        this.feedbackMessage =
          response.message || 'Your enquiry has been sent successfully.';
        this.isError = false;
        this.form = { fullName: '', email: '', mobile: '', message: '' };
        this.submitting = false;
      },
      error: (error) => {
        this.feedbackMessage =
          error.error?.message || 'Unable to send your enquiry.';
        this.isError = true;
        this.submitting = false;
      }
    });
  }
}