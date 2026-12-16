import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent implements OnInit {
  year: number = new Date().getFullYear();
  isLoggedIn = false;

  constructor(
    private _authService: AuthService,
    private _router: Router,
  ) {}

  ngOnInit(): void {
    this._listenToAuthState();
  }

  logout(): void {
    this._authService.logout();
    this._router.navigate(['/home']);
  }

  private _listenToAuthState(): void {
    this._authService.currentUser$.subscribe({
      next: () => {
        this.isLoggedIn = !!this._authService.getToken();
      },
    });
  }
}
