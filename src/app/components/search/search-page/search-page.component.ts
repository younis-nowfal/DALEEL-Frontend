import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Ad } from '../../../models/ad.model';
import { Business } from '../../../models/business.model';
import { AdService } from '../../../services/ad.service';
import { BusinessService } from '../../../services/business.service';
import { getImageUrl, resolveImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-search-page',
  imports: [HeaderComponent, FooterComponent, RouterLink, FormsModule],
  templateUrl: './search-page.component.html',
  styleUrl: './search-page.component.css',
})
export class SearchPageComponent implements OnInit {
  query = '';
  ads: Ad[] = [];
  businesses: Business[] = [];
  isLoadingAds = false;
  isLoadingBusinesses = false;
  adsError = '';
  businessesError = '';

  constructor(
    private route: ActivatedRoute,
    private adService: AdService,
    private businessService: BusinessService,
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const q = params.get('q');
      if (q) {
        this.query = q;
      } else {
        this.query = '';
      }
      this.runSearch();
    });
  }

  runSearch(): void {
    const keyword = this.query.trim();
    this.adsError = '';
    this.businessesError = '';

    if (!keyword) {
      this.ads = [];
      this.businesses = [];
      return;
    }

    this.isLoadingAds = true;
    this.adService
      .searchAds(keyword)
      .pipe(
        finalize(() => {
          this.isLoadingAds = false;
        }),
      )
      .subscribe({
        next: (ads: Ad[]) => {
          this.ads = ads ?? [];
        },
        error: (error: HttpErrorResponse) => {
          this.adsError = 'تعذر البحث في الإعلانات.';
          this.ads = [];
        },
      });

    this.isLoadingBusinesses = true;
    this.businessService
      .searchBusinesses(keyword)
      .pipe(
        finalize(() => {
          this.isLoadingBusinesses = false;
        }),
      )
      .subscribe({
        next: (response: Business[]) => {
          this.businesses = response ?? [];
        },
        error: (error: HttpErrorResponse) => {
          this.businessesError = 'تعذر البحث في المتاجر.';
          this.businesses = [];
        },
      });
  }

  onSearch(): void {
    this.runSearch();
  }

  getAdImage(ad: Ad): string {
    return getImageUrl(ad.imageUrls, ad.title || 'إعلان');
  }

  getBusinessImage(business: Business): string {
    return resolveImageUrl(business.logo, business.businessName || 'متجر');
  }
}
