import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface AdminUser {
    _id: string;
    fullName: string;
    email: string;
    role: string;
    createdAt?: string;
}

export interface UsersResponse {
    success: boolean;
    message?: string;
    totalUsers: number;
    users: AdminUser[];
}

export interface UserResponse {
    success: boolean;
    message: string;
    user: AdminUser;
}

export interface BasicResponse {
    success: boolean;
    message: string;
}

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private readonly apiUrl = 'https://saaj-aaichya-kalecha-backend.onrender.com/api/admin';

    constructor(private http: HttpClient) { }

    private getHeaders(token: string): HttpHeaders {
        return new HttpHeaders({
            Authorization: `Bearer ${token}`
        });
    }

    getAllUsers(token: string): Observable<UsersResponse> {
        return this.http.get<UsersResponse>(`${this.apiUrl}/users`, {
            headers: this.getHeaders(token)
        });
    }

    updateUser(
        id: string,
        fullName: string,
        token: string
    ): Observable<UserResponse> {
        return this.http.put<UserResponse>(
            `${this.apiUrl}/users/${id}`,
            { fullName },
            { headers: this.getHeaders(token) }
        );
    }

    deleteUser(id: string, token: string): Observable<BasicResponse> {
        return this.http.delete<BasicResponse>(`${this.apiUrl}/users/${id}`, {
            headers: this.getHeaders(token)
        });
    }
}