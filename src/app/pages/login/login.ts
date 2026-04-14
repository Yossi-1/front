import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Authservice } from '../../service/authservice';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(Authservice);
  private router = inject(Router);
  loginError: string | null = null;
  showPassword = false;
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loginError = null;
    const { email, password } = this.form.value;
    const cleanEmail = (email ?? '').trim();
    const cleanPassword = (password ?? '').trim();
    const success = await this.authService.login(cleanEmail, cleanPassword);
    if (success) {
      this.router.navigateByUrl('/home');
      return;
    }

    this.loginError = 'Correo o contraseña incorrectos. Intenta de nuevo.';
  }
}
