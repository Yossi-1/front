import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Authservice } from '../../service/authservice';

@Component({
  selector: 'app-alumnos',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './alumnos.html',
  styleUrl: './alumnos.scss',
})
export class Alumnos implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(Authservice);

  alumnos = this.authService.alumnos;
  editingId = signal<number | null>(null);
  searchTerm = signal('');

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    semester: [1, [Validators.required, Validators.min(1)]],
  });

  filteredAlumnos = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.alumnos();
    return this.alumnos().filter(
      a => a.name.toLowerCase().includes(term) ||
           a.email.toLowerCase().includes(term) ||
           (a.semester?.toString() ?? '').includes(term) ||
           a.id.toString().includes(term)
    );
  });

  ngOnInit() {
    this.authService.loadAlumnos();
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, password, semester } = this.form.value;
    const editId = this.editingId();

    if (editId !== null) {
      await this.authService.updateAlumno(editId, {
        name: name!,
        email: email!,
        semester: semester!,
      });
      this.editingId.set(null);
    } else {
      await this.authService.addAlumno({
        name: name!,
        email: email!,
        password: password!,
        semester: semester!,
      });
    }
    this.clearForm();
  }

  editAlumno(alumno: any) {
    this.editingId.set(alumno.id);
    this.form.patchValue({
      name: alumno.name,
      email: alumno.email,
      password: '',
      semester: alumno.semester,
    });
    this.form.get('password')?.clearValidators();
    this.form.get('password')?.updateValueAndValidity();
  }

  async deleteAlumno(id: number) {
    await this.authService.deleteAlumno(id);
  }

  clearForm() {
    this.form.reset({ semester: 1 });
    this.editingId.set(null);
    this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.form.get('password')?.updateValueAndValidity();
  }

  onSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }
}
