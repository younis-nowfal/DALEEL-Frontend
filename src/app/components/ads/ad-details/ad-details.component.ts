import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Ad } from '../../../models/ad.model';
import { Category } from '../../../models/category.model';
import { AdService } from '../../../services/ad.service';
import { CategoryService } from '../../../services/category.service';
import { AuthService } from '../../../services/auth.service';
import { FavoriteService } from '../../../services/favorite.service';
import { getImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-ad-details',
  imports: [HeaderComponent, FooterComponent, RouterLink],
  templateUrl: './ad-details.component.html',
  styleUrl: './ad-details.component.css',
})
export class AdDetailsComponent implements OnInit {
  ad: Ad | null = null;
  category: Category | null = null;
  isLoading = false;
  errorMessage = '';
  isLoggedIn = false;
  isFavorite = false;
  favoriteMessage = '';

  constructor(
    private _route: ActivatedRoute,
    private _adService: AdService,
    private _categoryService: CategoryService,
    private _authService: AuthService,
    private _favoriteService: FavoriteService,
  ) {}

  ngOnInit(): void {
    this.isLoggedIn = this._authService.isAuthenticated();
    this._loadAd();
  }

  getAdImage(): string {
    if (!this.ad) {
      return getImageUrl([], 'إعلان');
    }
    return getImageUrl(this.ad.imageUrls, this.ad.title || 'إعلان');
  }

  toggleFavorite(): void {
    if (!this.ad || !this.isLoggedIn) {
      this.favoriteMessage = 'سجّل الدخول أولاً لإضافة الإعلان إلى المفضلة.';
      return;
    }

    const request = this.isFavorite
      ? this._favoriteService.removeFavorite(this.ad.adId)
      : this._favoriteService.addFavorite(this.ad.adId);

    request.subscribe({
      next: () => {
        this.isFavorite = !this.isFavorite;
        this.favoriteMessage = this.isFavorite
          ? 'تمت إضافة الإعلان إلى المفضلة.'
          : 'تمت إزالة الإعلان من المفضلة.';
      },
      error: (error: HttpErrorResponse) => {
        this.favoriteMessage = 'تعذر تحديث المفضلة حالياً.';
      },
    });
  }

  private _loadAd(): void {
    const id = Number(this._route.snapshot.paramMap.get('id'));
    if (!id) {
      this.errorMessage = 'معرّف الإعلان غير صالح.';
      return;
    }

    this.isLoading = true;
    this._adService
      .getAdById(id)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: Ad) => {
          this.ad = response ?? null;
          if (this.ad) {
            this._loadCategory(this.ad.categoryId);
            this._loadFavoriteState(this.ad.adId);
          }
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل تفاصيل الإعلان.';
        },
      });
  }

  private _loadCategory(categoryId: number): void {
    this._categoryService.getCategoryById(categoryId).subscribe({
      next: (response: Category) => {
        this.category = response ?? null;
      },
      error: () => {
        this.category = null;
      },
    });
  }

  private _loadFavoriteState(adId: number): void {
    if (!this.isLoggedIn) {
      return;
    }

    this._favoriteService.isFavorite(adId).subscribe({
      next: (response) => {
        this.isFavorite = !!response.isFavorite;
      },
      error: () => {
        this.isFavorite = false;
      },
    });
  }
}
