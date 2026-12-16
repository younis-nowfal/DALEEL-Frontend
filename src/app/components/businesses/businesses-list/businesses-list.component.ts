import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Business } from '../../../models/business.model';
import { BusinessService } from '../../../services/business.service';
import { resolveImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-businesses-list',
  imports: [HeaderComponent, FooterComponent, RouterLink, FormsModule],
  templateUrl: './businesses-list.component.html',
  styleUrl: './businesses-list.component.css',
})
export class BusinessesListComponent implements OnInit {
  businesses: Business[] = [];
  searchText = '';
  isLoading = false;
  errorMessage = '';

  constructor(private businessService: BusinessService) {}

  ngOnInit(): void {
    this.loadBusinesses();
  }

  getBusinessImage(business: Business): string {
    return resolveImageUrl(business.logo, business.businessName || 'متجر');
  }

  onSearch(): void {
    this.loadBusinesses();
  }

  loadBusinesses(): void {
    const keyword = this.searchText.trim();
    this.isLoading = true;
    this.errorMessage = '';

    const request = keyword
      ? this.businessService.searchBusinesses(keyword)
      : this.businessService.getBusinesses();

    request
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: Business[]) => {
          this.businesses = response ?? [];
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل المتاجر حالياً.';
          this.businesses = [];
        },
      });
  }
}
