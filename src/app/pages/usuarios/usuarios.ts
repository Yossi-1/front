import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Authservice } from '../../service/authservice';

@Component({
  selector: 'app-usuarios',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class Usuarios implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(Authservice);

  users = this.authService.users;
  editingId = signal<number | null>(null);
  searchTerm = signal('');

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  filteredUsers = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.users();
    return this.users().filter(
      u => u.name.toLowerCase().includes(term) ||
           u.email.toLowerCase().includes(term) ||
           u.id.toString().includes(term)
    );
  });

  ngOnInit() {
    this.authService.loadUsers();
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, password } = this.form.value;
    const editId = this.editingId();

    if (editId !== null) {
      await this.authService.updateUser(editId, {
        name: name!,
        email: email!,
      });
      this.editingId.set(null);
    } else {
      await this.authService.addUser(name!, email!, password!);
    }
    this.clearForm();
  }

  editUser(user: any) {
    this.editingId.set(user.id);
    this.form.patchValue({
      name: user.name,
      email: user.email,
      password: '',
    });
    this.form.get('password')?.clearValidators();
    this.form.get('password')?.updateValueAndValidity();
  }

  async deleteUser(id: number) {
    await this.authService.deleteUser(id);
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
