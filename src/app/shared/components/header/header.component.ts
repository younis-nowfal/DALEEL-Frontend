import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../services/auth.service';
import { UserDto } from '../../../models/auth.model';
import { resolveImageUrl } from '../../../shared/image-url';

@Component({
  selector: 'app-header',
  imports: [RouterLink, MatButtonModule, FormsModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent implements OnInit {
  isLoggedIn = false;
  currentUser: UserDto | null = null;
  profileImageUrl: string | null = null;
  isMenuOpen = false;
  searchText = '';

  constructor(
    private _authService: AuthService,
    private _router: Router,
  ) {}

  ngOnInit(): void {
    this._listenToAuthState();
    this._listenToProfileImage();
  }

  onSearch(): void {
    const keyword = this.searchText.trim();

    if (!keyword) {
      this._router.navigate(['/search']);
      return;
    }

    this._router.navigate(['/search'], { queryParams: { q: keyword } });
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  getProfileImageUrl(): string {
    var userName = 'User';
    if (this.currentUser && this.currentUser.username) {
      userName = this.currentUser.username;
    }
    return resolveImageUrl(this.profileImageUrl, userName);
  }

  logout(): void {
    this._authService.logout();
    this.isMenuOpen = false;
    this._router.navigate(['/home']);
  }

  private _listenToAuthState(): void {
    this._authService.currentUser$.subscribe({
      next: (user) => {
        this.currentUser = user;
        this.isLoggedIn = !!this._authService.getToken();
      },
    });
  }

  private _listenToProfileImage(): void {
    this._authService.profileImage$.subscribe({
      next: (imageUrl) => {
        this.profileImageUrl = imageUrl;
      },
    });
  }
}
