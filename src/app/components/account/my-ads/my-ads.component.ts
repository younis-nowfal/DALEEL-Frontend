import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Ad } from '../../../models/ad.model';
import { AdService } from '../../../services/ad.service';
import { AuthService } from '../../../services/auth.service';
import { getImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-my-ads',
  imports: [HeaderComponent, FooterComponent, RouterLink, FormsModule],
  templateUrl: './my-ads.component.html',
  styleUrl: './my-ads.component.css',
})
export class MyAdsComponent implements OnInit {
  ads: Ad[] = [];
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  editingAdId: number | null = null;
  editingAdOriginal: Ad | null = null;

  editTitle = '';
  editPrice: number | null = null;
  editDescription = '';
  editContent = '';
  editCategoryId = 0;
  editRegionId = 0;

  constructor(
    private _adService: AdService,
    private _authService: AuthService,
  ) {}

  ngOnInit(): void {
    this._loadMyAds();
  }

  getAdImage(ad: Ad): string {
    return getImageUrl(ad.imageUrls, ad.title || 'إعلان');
  }

  startEdit(ad: Ad): void {
    this.editingAdId = ad.adId;
    this.editingAdOriginal = ad;
    this.editTitle = ad.title ?? '';
    this.editPrice = ad.price ?? null;
    this.editDescription = ad.description ?? '';
    this.editContent = ad.content ?? '';
    this.editCategoryId = ad.categoryId;
    this.editRegionId = ad.regionId;
    this.successMessage = '';
    this.errorMessage = '';
  }

  cancelEdit(): void {
    this.editingAdId = null;
    this.editingAdOriginal = null;
    this.editTitle = '';
    this.editPrice = null;
    this.editDescription = '';
    this.editContent = '';
    this.editCategoryId = 0;
    this.editRegionId = 0;
  }

  saveEdit(): void {
    if (!this.editingAdId || !this.editingAdOriginal) {
      return;
    }

    if (!this.editCategoryId || !this.editRegionId) {
      this.errorMessage = 'بيانات الإعلان غير مكتملة.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this._adService
      .updateAd(this.editingAdId, {
        categoryId: Number(this.editCategoryId),
        regionId: Number(this.editRegionId),
        businessItemId: this.editingAdOriginal.businessItemId,
        title: this.editTitle || null,
        price: this.editPrice === null || this.editPrice === undefined ? null : Number(this.editPrice),
        description: this.editDescription || null,
        content: this.editContent || null,
      })
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (res) => {
          this.successMessage = res.message || 'تم تحديث الإعلان.';
          this.editingAdId = null;
          this.editingAdOriginal = null;
          this._loadMyAds();
        },
        error: () => {
          this.errorMessage = 'تعذر تحديث الإعلان.';
        },
      });
  }

  deleteAd(ad: Ad): void {
    if (!confirm(`هل تريد حذف الإعلان "${ad.title || 'بدون عنوان'}"?`)) {
      return;
    }
    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this._adService
      .deleteAd(ad.adId)
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (res) => {
          this.successMessage = res.message || 'تم حذف الإعلان.';
          this._loadMyAds();
        },
        error: () => {
          this.errorMessage = 'تعذر حذف الإعلان.';
        },
      });
  }

  private _loadMyAds(): void {
    const userId = this._authService.getCurrentUserId();
    if (!userId) {
      this.errorMessage = 'تعذر تحديد المستخدم الحالي.';
      return;
    }
    this.isLoading = true;
    this._adService
      .getAdsByUser(userId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (ads: Ad[]) => {
          this.ads = ads ?? [];
        },
        error: () => {
          this.errorMessage = 'تعذر تحميل إعلاناتك.';
        },
      });
  }
}
