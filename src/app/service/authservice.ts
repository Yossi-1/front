import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Maestro {
  id: number;
  name: string;
  email: string;
  degree: string;
  phoneNumber: string | null;
}

export interface Alumno {
  id: number;
  name: string;
  email: string;
  semester: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class Authservice {
  private http = inject(HttpClient);
  private readonly API = 'http://localhost:3000/auth';
  private readonly API_MAESTROS = 'http://localhost:3000/maestros';
  private readonly API_ALUMNOS = 'http://localhost:3000/alumnos';

  private readonly _users = signal<User[]>([]);
  readonly users = computed(() => this._users());

  private readonly _maestros = signal<Maestro[]>([]);
  readonly maestros = computed(() => this._maestros());

  private readonly _alumnos = signal<Alumno[]>([]);
  readonly alumnos = computed(() => this._alumnos());

  private readonly storageKey = 'SessionUser';
  private readonly tokenKey = 'AuthToken';

  private readonly _currentUsers = signal<SessionUser | null>(this.readFromstorage());
  readonly currentUser = computed(() => this._currentUsers());
  readonly isAuthenticated = computed(() => this._currentUsers() !== null);

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem(this.tokenKey) ?? '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  async login(email: string, password: string): Promise<boolean> {
    try {
      const res: any = await firstValueFrom(
        this.http.post(`${this.API}/login`, { email, password })
      );
      const sessionUser: SessionUser = {
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
      };
      localStorage.setItem(this.tokenKey, res.token);
      localStorage.setItem(this.storageKey, JSON.stringify(sessionUser));
      this._currentUsers.set(sessionUser);
      return true;
    } catch {
      return false;
    }
  }

  readFromstorage(): SessionUser | null {
    const user = localStorage.getItem(this.storageKey);
    if (!user) return null;
    try {
      return JSON.parse(user) as SessionUser;
    } catch {
      return null;
    }
  }

  logout(): void {
    this._currentUsers.set(null);
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.tokenKey);
  }

  async loadUsers(): Promise<void> {
    try {
      const users = await firstValueFrom(
        this.http.get<User[]>(`${this.API}/users`, { headers: this.getHeaders() })
      );
      this._users.set(users);
    } catch {
      this._users.set([]);
    }
  }

  async addUser(name: string, email: string, password: string): Promise<void> {
    await firstValueFrom(
      this.http.post(`${this.API}/register`, { name, email, password })
    );
    await this.loadUsers();
  }

  async updateUser(id: number, data: { name: string; email: string }): Promise<void> {
    await firstValueFrom(
      this.http.put(`${this.API}/users/${id}`, data, { headers: this.getHeaders() })
    );
    await this.loadUsers();
  }

  async deleteUser(id: number): Promise<void> {
    await firstValueFrom(
      this.http.delete(`${this.API}/users/${id}`, { headers: this.getHeaders() })
    );
    await this.loadUsers();
  }

  // ──────── Maestros ────────

  async loadMaestros(): Promise<void> {
    try {
      const maestros = await firstValueFrom(
        this.http.get<Maestro[]>(`${this.API_MAESTROS}/maestros`, { headers: this.getHeaders() })
      );
      this._maestros.set(maestros);
    } catch {
      this._maestros.set([]);
    }
  }

  async addMaestro(data: { name: string; email: string; password: string; degree: string; phoneNumber: string }): Promise<void> {
    await firstValueFrom(
      this.http.post(`${this.API_MAESTROS}/create`, data, { headers: this.getHeaders() })
    );
    await this.loadMaestros();
  }

  async updateMaestro(id: number, data: { name: string; email: string; degree: string; phoneNumber: string }): Promise<void> {
    await firstValueFrom(
      this.http.put(`${this.API_MAESTROS}/maestros/${id}`, data, { headers: this.getHeaders() })
    );
    await this.loadMaestros();
  }

  async deleteMaestro(id: number): Promise<void> {
    await firstValueFrom(
      this.http.delete(`${this.API_MAESTROS}/maestros/${id}`, { headers: this.getHeaders() })
    );
    await this.loadMaestros();
  }

  // ──────── Alumnos ────────

  async loadAlumnos(): Promise<void> {
    try {
      const alumnos = await firstValueFrom(
        this.http.get<Alumno[]>(`${this.API_ALUMNOS}/alumnos`, { headers: this.getHeaders() })
      );
      this._alumnos.set(alumnos);
    } catch {
      this._alumnos.set([]);
    }
  }

  async addAlumno(data: { name: string; email: string; password: string; semester: number }): Promise<void> {
    await firstValueFrom(
      this.http.post(`${this.API_ALUMNOS}/create`, data, { headers: this.getHeaders() })
    );
    await this.loadAlumnos();
  }

  async updateAlumno(id: number, data: { name: string; email: string; semester: number }): Promise<void> {
    await firstValueFrom(
      this.http.put(`${this.API_ALUMNOS}/alumnos/${id}`, data, { headers: this.getHeaders() })
    );
    await this.loadAlumnos();
  }

  async deleteAlumno(id: number): Promise<void> {
    await firstValueFrom(
      this.http.delete(`${this.API_ALUMNOS}/alumnos/${id}`, { headers: this.getHeaders() })
    );
    await this.loadAlumnos();
  }
}