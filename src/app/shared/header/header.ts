import { Component, inject } from '@angular/core';
import { MatToolbar } from '@angular/material/toolbar';
import { Authservice } from '../../service/authservice';
import { SlicePipe , TitleCasePipe, UpperCasePipe} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {MatMenuModule} from '@angular/material/menu';
import {MatButtonModule} from '@angular/material/button';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [
    MatToolbar,
    SlicePipe,
    UpperCasePipe,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
  ],
  templateUrl: './header.html',
  styleUrls: ['./header.scss'],
})
export class Header {
  public readonly auth = inject(Authservice);
  private readonly router = inject(Router);
  public logout():void{
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}