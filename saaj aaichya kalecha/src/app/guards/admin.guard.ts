import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const adminGuard: CanActivateFn = () => {
    const router = inject(Router);
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (!token || !savedUser) {
        return router.createUrlTree(['/login']);
    }

    try {
        const user = JSON.parse(savedUser);

        if (user.role === 'admin') {
            return true;
        }

        return router.createUrlTree(['/user']);
    } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return router.createUrlTree(['/login']);
    }
};