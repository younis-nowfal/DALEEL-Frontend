import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AdFavorite } from '../../../models/favorite.model';
import { AuthService } from '../../../services/auth.service';
import { FavoriteService } from '../../../services/favorite.service';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-favorites',
  imports: [HeaderComponent, FooterComponent, RouterLink],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css',
})
export class FavoritesComponent implements OnInit {
  favorites: AdFavorite[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private favoriteService: FavoriteService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.loadFavorites();
  }

  loadFavorites(): void {
    const userId = this.authService.getCurrentUserId();
    if (!userId) {
      this.errorMessage = 'تعذر تحديد المستخدم الحالي.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.favoriteService
      .getFavoritesByUser(userId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (items: AdFavorite[]) => {
          this.favorites = items ?? [];
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل المفضلة.';
        },
      });
  }

  remove(adId: number): void {
    this.favoriteService.removeFavorite(adId).subscribe({
      next: () => {
        this.loadFavorites();
      },
      error: () => {
        this.errorMessage = 'تعذر حذف الإعلان من المفضلة.';
      },
    });
  }
}
