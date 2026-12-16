import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { finalize } from 'rxjs';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { Ad } from '../../models/ad.model';
import { Business } from '../../models/business.model';
import { Category } from '../../models/category.model';
import { Product } from '../../models/product.model';
import { AdService } from '../../services/ad.service';
import { BusinessService } from '../../services/business.service';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';
import { getImageUrl, resolveImageUrl } from '../../shared/image-url';

@Component({
  selector: 'app-home',
  imports: [
    HeaderComponent,
    FooterComponent,
    RouterLink,
    FormsModule,
    MatButtonModule,
    MatCardModule,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  categories: Category[] = [];
  featuredAds: Ad[] = [];
  featuredBusinesses: Business[] = [];
  featuredProducts: Product[] = [];

  expandedCategoryId: number | null = null;
  subCategoriesByParentId: Record<number, Category[]> = {};
  subCategoriesLoadingId: number | null = null;
  subCategoriesError = '';
  heroSearchText = '';

  isCategoriesLoading = false;
  isAdsLoading = false;
  isBusinessesLoading = false;
  isProductsLoading = false;

  categoriesError = '';
  adsError = '';
  businessesError = '';
  productsError = '';

  constructor(
    private categoryService: CategoryService,
    private adService: AdService,
    private businessService: BusinessService,
    private productService: ProductService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadHomeData();
  }

  onHeroSearch(): void {
    const keyword = this.heroSearchText.trim();
    this.router.navigate(['/search'], { queryParams: keyword ? { q: keyword } : {} });
  }

  onCategoryClick(category: Category): void {
    if (this.expandedCategoryId === category.categoryId) {
      this.expandedCategoryId = null;
      this.subCategoriesError = '';
      return;
    }

    this.expandedCategoryId = category.categoryId;
    this.subCategoriesError = '';

    if (this.subCategoriesByParentId[category.categoryId]) {
      return;
    }

    this.loadSubCategories(category.categoryId);
  }

  getExpandedSubCategories(): Category[] {
    if (this.expandedCategoryId === null) {
      return [];
    }
    return this.subCategoriesByParentId[this.expandedCategoryId] || [];
  }

  getCategoryIcon(name: string): string {
    const value = (name || '').toLowerCase();
    if (value.includes('سيارات') || value.includes('سيارة')) {
      return '🚗';
    }
    if (value.includes('عقارات') || value.includes('عقار') || value.includes('شقق')) {
      return '🏠';
    }
    if (
      value.includes('الكترونيات') ||
      value.includes('إلكترونيات') ||
      value.includes('جوال') ||
      value.includes('كمبيوتر')
    ) {
      return '📱';
    }
    if (value.includes('أثاث') || value.includes('اثاث')) {
      return '🛋️';
    }
    if (value.includes('وظائف') || value.includes('عمل')) {
      return '💼';
    }
    if (value.includes('خدمات')) {
      return '🛠️';
    }
    if (value.includes('حيوانات')) {
      return '🐾';
    }
    if (value.includes('ملابس') || value.includes('موضة')) {
      return '👕';
    }
    if (value.includes('رياضة')) {
      return '⚽';
    }
    return '📦';
  }

  getAdImage(ad: Ad): string {
    return getImageUrl(ad.imageUrls, ad.title || 'إعلان');
  }

  getBusinessImage(business: Business): string {
    return resolveImageUrl(business.logo, business.businessName || 'متجر');
  }

  getProductImage(product: Product): string {
    return getImageUrl(product.imageUrls, product.itemName || 'منتج');
  }

  formatPrice(price: number | null): string {
    if (price === null) {
      return 'السعر عند التواصل';
    }
    return price + ' ر.ي';
  }

  private loadHomeData(): void {
    this.loadMainCategories();
    this.loadFeaturedAds();
    this.loadFeaturedBusinesses();
    this.loadFeaturedProducts();
  }

  private loadMainCategories(): void {
    this.isCategoriesLoading = true;
    this.categoriesError = '';

    this.categoryService
      .getMainCategories()
      .pipe(
        finalize(() => {
          this.isCategoriesLoading = false;
        }),
      )
      .subscribe({
        next: (categories: Category[]) => {
          this.categories = (categories || []).filter((category) => category.isActive);
        },
        error: () => {
          this.categoriesError = 'تعذر تحميل التصنيفات.';
        },
      });
  }

  private loadSubCategories(parentCategoryId: number): void {
    this.subCategoriesLoadingId = parentCategoryId;

    this.categoryService
      .getCategoryChildren(parentCategoryId)
      .pipe(
        finalize(() => {
          this.subCategoriesLoadingId = null;
        }),
      )
      .subscribe({
        next: (categories: Category[]) => {
          this.subCategoriesByParentId[parentCategoryId] = categories || [];
        },
        error: () => {
          this.subCategoriesError = 'تعذر تحميل التصنيفات الفرعية.';
        },
      });
  }

  private loadFeaturedAds(): void {
    this.isAdsLoading = true;
    this.adsError = '';

    this.adService
      .getAds()
      .pipe(
        finalize(() => {
          this.isAdsLoading = false;
        }),
      )
      .subscribe({
        next: (ads: Ad[]) => {
          this.featuredAds = (ads || []).slice(0, 3);
        },
        error: () => {
          this.adsError = 'تعذر تحميل الإعلانات.';
        },
      });
  }

  private loadFeaturedBusinesses(): void {
    this.isBusinessesLoading = true;
    this.businessesError = '';

    this.businessService
      .getBusinesses()
      .pipe(
        finalize(() => {
          this.isBusinessesLoading = false;
        }),
      )
      .subscribe({
        next: (items: Business[]) => {
          this.featuredBusinesses = (items || []).slice(0, 3);
        },
        error: () => {
          this.businessesError = 'تعذر تحميل المتاجر.';
        },
      });
  }

  private loadFeaturedProducts(): void {
    this.isProductsLoading = true;
    this.productsError = '';

    this.productService
      .getProducts()
      .pipe(
        finalize(() => {
          this.isProductsLoading = false;
        }),
      )
      .subscribe({
        next: (items: Product[]) => {
          this.featuredProducts = (items || []).slice(0, 4);
        },
        error: () => {
          this.productsError = 'تعذر تحميل المنتجات.';
        },
      });
  }

}
