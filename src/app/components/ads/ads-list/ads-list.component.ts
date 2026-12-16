import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Ad } from '../../../models/ad.model';
import { AdService } from '../../../services/ad.service';
import { getImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-ads-list',
  imports: [HeaderComponent, FooterComponent, RouterLink, FormsModule],
  templateUrl: './ads-list.component.html',
  styleUrl: './ads-list.component.css',
})
export class AdsListComponent implements OnInit {
  ads: Ad[] = [];
  isLoading = false;
  errorMessage = '';
  searchText = '';
  categoryId: number | null = null;

  constructor(
    private _adService: AdService,
    private _route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this._route.queryParamMap.subscribe((params) => {
      const categoryIdValue = params.get('categoryId');
      this.categoryId = categoryIdValue ? Number(categoryIdValue) : null;
      this.searchText = params.get('q') ?? '';
      this._loadAds();
    });
  }

  onSearch(): void {
    this._loadAds();
  }

  getAdImage(ad: Ad): string {
    return getImageUrl(ad.imageUrls, ad.title || 'إعلان');
  }

  private _loadAds(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this._getAdsRequest()
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (ads: Ad[]) => {
          this.ads = ads ?? [];
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل الإعلانات.';
          this.ads = [];
        },
      });
  }

  private _getAdsRequest() {
    const keyword = this.searchText.trim();
    if (keyword) return this._adService.searchAds(keyword);
    if (this.categoryId) return this._adService.getAdsByCategory(this.categoryId);
    return this._adService.getAds();
  }
}
