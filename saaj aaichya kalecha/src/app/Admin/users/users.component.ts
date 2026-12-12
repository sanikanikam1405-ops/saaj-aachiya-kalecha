import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  loading = false;
  message = '';
  token = localStorage.getItem('token') || '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    if (!this.token) {
      this.message = 'Please login as Admin to view users.';
      return;
    }

    this.loading = true;
    this.message = '';

    this.adminService.getAllUsers(this.token).subscribe({
      next: (response) => {
        this.users = response.users || [];
        this.loading = false;
      },
      error: (error) => {
        this.message = error.error?.message || 'Unable to load users.';
        this.loading = false;
      }
    });
  }

  editUser(user: any): void {
    const enteredName = prompt('Enter the new customer name:', user.fullName);

    if (enteredName === null) return;

    const fullName = enteredName.trim();

    if (!fullName) {
      this.message = 'Customer name cannot be empty.';
      return;
    }

    if (fullName === user.fullName) return;

    this.adminService.updateUser(user._id, fullName, this.token).subscribe({
      next: (response) => {
        this.message = response.message || 'Customer name updated successfully.';
        this.loadUsers();
      },
      error: (error) => {
        this.message =
          error.error?.message || 'Unable to update customer name.';
      }
    });
  }

  deleteUser(id: string): void {
    if (!confirm('Are you sure you want to delete this user?')) return;

    this.adminService.deleteUser(id, this.token).subscribe({
      next: (response) => {
        this.message = response.message || 'User deleted successfully.';
        this.loadUsers();
      },
      error: (error) => {
        this.message = error.error?.message || 'Unable to delete user.';
      }
    });
  }
}