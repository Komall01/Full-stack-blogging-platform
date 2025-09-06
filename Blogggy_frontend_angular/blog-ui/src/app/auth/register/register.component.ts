import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import Swal from 'sweetalert2';

@Component({
  standalone: true,
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
  <div class="auth-card">
    <h2>Create account</h2>

    <form [formGroup]="form" (ngSubmit)="submit()">
      <label>
        Name
        <input formControlName="name" />
      </label>
      <div class="field-error" *ngIf="name.invalid && name.touched">
        <small *ngIf="name.errors?.['required']">Name is required</small>
      </div>

      <label>
        Email
        <input type="email" formControlName="email" />
      </label>
      <div class="field-error" *ngIf="email.invalid && email.touched">
        <small *ngIf="email.errors?.['required']">Email is required</small>
        <small *ngIf="email.errors?.['email']">Enter a valid email</small>
      </div>

      <label>
        Password
        <input type="password" formControlName="password" />
      </label>
      <div class="field-error" *ngIf="password.invalid && password.touched">
        <small *ngIf="password.errors?.['required']">Password is required</small>
        <small *ngIf="password.errors?.['minlength']">Password must be at least 6 characters</small>
      </div>

      <label>
        Confirm Password
        <input type="password" formControlName="confirmPassword" />
      </label>
      <div class="field-error" *ngIf="form.errors?.['mismatch'] && (confirmPassword.touched || password.touched)">
        <small>Passwords do not match</small>
      </div>

      <button type="submit" [disabled]="loading">
        {{ loading ? 'Creating...' : 'Register' }}
      </button>
    </form>

    <div class="small">
      Already have an account? <a routerLink="/login">Login</a>
    </div>
  </div>
  `,
  styles: [`
    .auth-card { max-width:420px; margin:40px auto; padding:20px; border:1px solid #e0e0e0; border-radius:6px; }
    label { display:block; margin:8px 0; }
    input { width:100%; padding:8px; box-sizing:border-box; margin-top:4px; }
    .field-error small { color: #b00020; }
    button { margin-top:12px; padding:8px 12px; }
    .small { margin-top:12px; font-size:0.9rem; }
  `]
})
export class RegisterComponent implements OnInit {
  form!: FormGroup;
  loading = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordsMatch });
  }

  get name(): AbstractControl { return this.form.controls['name']; }
  get email(): AbstractControl { return this.form.controls['email']; }
  get password(): AbstractControl { return this.form.controls['password']; }
  get confirmPassword(): AbstractControl { return this.form.controls['confirmPassword']; }

  passwordsMatch(group: AbstractControl) {
    const p = group.get('password')?.value;
    const cp = group.get('confirmPassword')?.value;
    return p === cp ? null : { mismatch: true };
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { name, email, password } = this.form.value;

    this.auth.register(name!, email!, password!).subscribe({
      next: () => {
        this.loading = false;
        Swal.fire('Bloggy', 'User registered successfully!', 'success').then(() => {
          this.router.navigate(['/login']);
        });
      },
      error: err => {
        this.loading = false;
        Swal.fire('Bloggy', err?.error?.message || 'Registration failed', 'error');
      }
    });
  }
}
