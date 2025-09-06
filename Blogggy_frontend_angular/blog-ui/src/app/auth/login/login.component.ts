import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
  <div class="auth-card">
    <h2>Login</h2>

    <form [formGroup]="form" (ngSubmit)="submit()">
      <label>
        Email
        <input type="email" formControlName="email" />
      </label>
      <div class="field-error" *ngIf="email.invalid && email.touched">
        <small *ngIf="email.errors?.['required']">Email is required</small>
        <small *ngIf="email.errors?.['email']">Enter a valid email</small>
      </div>

        <div class="field-error" *ngIf="password.invalid && password.touched">
            <small *ngIf="password.errors?.['required']">Password is required</small>
        </div>

      <label>
        Password
        <input type="password" formControlName="password" />
      </label>
      <div class="field-error" *ngIf="password.invalid && password.touched">
        <small>Password is required</small>
      </div>

      <div class="form-error" *ngIf="error">{{ error }}</div>

      <button type="submit" [disabled]="loading">
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>
    </form>

    <div class="small">
      Don't have an account? <a routerLink="/register">Register</a>
    </div>
  </div>
  `,
  styles: [`
    .auth-card { max-width:420px; margin:40px auto; padding:20px; border:1px solid #e0e0e0; border-radius:6px; }
    label { display:block; margin:8px 0; }
    input { width:100%; padding:8px; box-sizing:border-box; margin-top:4px; }
    .field-error small, .form-error { color: #b00020; }
    button { margin-top:12px; padding:8px 12px; }
    .small { margin-top:12px; font-size:0.9rem; }
  `]
})
export class LoginComponent implements OnInit {
  form: FormGroup;  // ✅ Proper type
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  get email() { return this.form.controls['email']; }
  get password() { return this.form.controls['password']; }

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/');
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;
    const { email, password } = this.form.value;

    this.auth.login(email, password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl('/');
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || err?.error || 'Login failed. Check credentials.';
      }
    });
  }
}
