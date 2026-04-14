import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Authservice } from '../../service/authservice';

@Component({
  selector: 'app-maestros',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './maestros.html',
  styleUrl: './maestros.scss',
})
export class Maestros implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(Authservice);

  maestros = this.authService.maestros;
  editingId = signal<number | null>(null);
  searchTerm = signal('');

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    degree: ['', [Validators.required, Validators.pattern(/^(lic\.?|ing\.?|licenciado|licenciada|ingeniero|ingeniera)/i)]],
    phoneNumber: ['', [Validators.pattern(/^\d{10}$/)]],
  });

  filteredMaestros = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.maestros();
    return this.maestros().filter(
      m => m.name.toLowerCase().includes(term) ||
           m.email.toLowerCase().includes(term) ||
           m.degree.toLowerCase().includes(term) ||
           m.id.toString().includes(term)
    );
  });

  ngOnInit() {
    this.authService.loadMaestros();
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, password, degree, phoneNumber } = this.form.value;
    const editId = this.editingId();

    if (editId !== null) {
      await this.authService.updateMaestro(editId, {
        name: name!,
        email: email!,
        degree: degree!,
        phoneNumber: phoneNumber ?? '',
      });
      this.editingId.set(null);
    } else {
      await this.authService.addMaestro({
        name: name!,
        email: email!,
        password: password!,
        degree: degree!,
        phoneNumber: phoneNumber ?? '',
      });
    }
    this.clearForm();
  }

  editMaestro(maestro: any) {
    this.editingId.set(maestro.id);
    this.form.patchValue({
      name: maestro.name,
      email: maestro.email,
      password: '',
      degree: maestro.degree,
      phoneNumber: maestro.phoneNumber ?? '',
    });
    this.form.get('password')?.clearValidators();
    this.form.get('password')?.updateValueAndValidity();
  }

  async deleteMaestro(id: number) {
    await this.authService.deleteMaestro(id);
  }

  clearForm() {
    this.form.reset();
    this.editingId.set(null);
    this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.form.get('password')?.updateValueAndValidity();
  }

  onSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }
}
