import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';

// Layout components
import { GuestlayoutComponent } from './layout/guestlayout/guestlayout.component';
import { UserslayoutComponent } from './layout/userslayout/userslayout.component';
import { AdminlayoutComponent } from './layout/adminlayout/adminlayout.component';

// Guest components
import { HomeComponent } from './Guest/home/home.component';
import { CollectionComponent } from './Guest/collection/collection.component';
import { DesignComponent } from './Guest/design/design.component';
import { DesignDetailsComponent } from './Guest/design-details/design-details.component';
import { AboutComponent } from './Guest/about/about.component';
import { LoginComponent } from './Guest/login/login.component';
import { RegisterComponent } from './Guest/register/register.component';

// User components
import { DashboardComponent as UserDashboardComponent } from './users/dashboard/dashboard.component';
import { ProfileComponent } from './users/profile/profile.component';
import { MeasurementsComponent as UserMeasurementsComponent } from './users/measurements/measurements.component';
import { GalleryComponent } from './users/gallery/gallery.component';
import { OrdersComponent as UserOrdersComponent } from './users/orders/orders.component';
import { TrackingComponent } from './users/tracking/tracking.component';
import { PaymentsComponent as UserPaymentsComponent } from './users/payments/payments.component';
import { FeedbackComponent as UserFeedbackComponent } from './users/feedback/feedback.component';
import { ContactusComponent } from './users/contactus/contactus.component';

// Admin components
import { BillingComponent } from './Admin/billing/billing.component';
import { DashboardComponent as AdminDashboardComponent } from './Admin/dashboard/dashboard.component';
import { DesignComponent as AdminDesignComponent } from './Admin/design/design.component';
import { EnquiriesComponent } from './Admin/enquiries/enquiries.component';
import { FeedbackComponent as AdminFeedbackComponent } from './Admin/feedback/feedback.component';
import { MeasurementComponent } from './Admin/measurement/measurement.component';
import { OrdersComponent as AdminOrdersComponent } from './Admin/orders/orders.component';
import { PaymentComponent } from './Admin/payments/payment.component';
import { ReportsComponent } from './Admin/reports/reports.component';
import { UsersComponent } from './Admin/users/users.component';

export const routes: Routes = [
  {
    path: '',
    component: GuestlayoutComponent,
    children: [
      { path: '', component: HomeComponent, pathMatch: 'full' },
      { path: 'collection', component: CollectionComponent },
      { path: 'designs', component: DesignComponent },
      { path: 'designs/:category', component: DesignDetailsComponent },
      { path: 'about', component: AboutComponent },
      { path: 'registration', component: RegisterComponent },
      { path: 'login', component: LoginComponent }
    ]
  },
  {
    path: 'user',
    component: UserslayoutComponent,
    children: [
      { path: '', component: UserDashboardComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'measurements', component: UserMeasurementsComponent },
      { path: 'gallery', component: GalleryComponent },
      { path: 'orders', component: UserOrdersComponent },
      { path: 'tracking', component: TrackingComponent },
      { path: 'payments', component: UserPaymentsComponent },
      { path: 'feedback', component: UserFeedbackComponent },
      { path: 'contact', component: ContactusComponent }
    ]
  },
  {
    path: 'admin',
    component: AdminlayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', component: AdminDashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'designs', component: AdminDesignComponent },
      { path: 'orders', component: AdminOrdersComponent },
      { path: 'measurements', component: MeasurementComponent },
      { path: 'billing', component: BillingComponent },
      { path: 'payments', component: PaymentComponent },
      { path: 'reports', component: ReportsComponent },
      { path: 'feedback', component: AdminFeedbackComponent },
      { path: 'enquiries', component: EnquiriesComponent }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];