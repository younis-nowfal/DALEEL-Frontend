import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Ad } from '../../../models/ad.model';
import { AdService } from '../../../services/ad.service';
import { getImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-services-page',
  imports: [HeaderComponent, FooterComponent, RouterLink],
  templateUrl: './services-page.component.html',
  styleUrl: './services-page.component.css',
})
export class ServicesPageComponent implements OnInit {
  ads: Ad[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(private adService: AdService) {}

  ngOnInit(): void {
    this.loadAds();
  }

  getAdImage(ad: Ad): string {
    return getImageUrl(ad.imageUrls, ad.title || 'خدمة');
  }

  loadAds(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.adService
      .getAds()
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
          this.errorMessage = 'تعذر تحميل الخدمات.';
          this.ads = [];
        },
      });
  }
}
