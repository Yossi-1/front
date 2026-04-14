import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Authservice } from '../../service/authservice';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  public readonly authService = inject(Authservice);
  private readonly router = inject(Router);
  
  public logout() : void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
