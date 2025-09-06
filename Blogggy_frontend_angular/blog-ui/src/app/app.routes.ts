import { Routes } from '@angular/router';

// Blog Components
import { PostListComponent } from './posts/post-list/post-list.component';
import { PostDetailComponent } from './posts/post-detail/post-detail.component';
import { PostFormComponent } from './posts/post-form/post-form.component';

// Auth Components
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';

// Auth Guard
import { authGuard } from './core/guards/core.guard';

export const routes: Routes = [
  // Default → redirect to /posts if logged in
  { path: '', redirectTo: 'posts', pathMatch: 'full' },

  // Blog routes
  { path: 'posts', component: PostListComponent, canActivate: [authGuard] },
  { path: 'post/:slug', component: PostDetailComponent, canActivate: [authGuard] },
  { path: 'new', component: PostFormComponent , canActivate: [authGuard]},
  { path: 'edit/:id', component: PostFormComponent, canActivate: [authGuard] },

  // Authentication
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Wildcard → redirect to /posts
  { path: '**', redirectTo: 'posts' }
];
