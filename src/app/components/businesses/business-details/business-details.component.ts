import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Business } from '../../../models/business.model';
import { BusinessCategory } from '../../../models/business-category.model';
import { Product } from '../../../models/product.model';
import { BusinessService } from '../../../services/business.service';
import { BusinessCategoryService } from '../../../services/business-category.service';
import { ProductService } from '../../../services/product.service';
import { resolveImageUrl, getImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-business-details',
  imports: [HeaderComponent, FooterComponent, RouterLink],
  templateUrl: './business-details.component.html',
  styleUrl: './business-details.component.css',
})
export class BusinessDetailsComponent implements OnInit {
  business: Business | null = null;
  categories: BusinessCategory[] = [];
  products: Product[] = [];

  selectedCategoryId: number | null = null;

  isLoading = false;
  isLoadingProducts = false;
  errorMessage = '';
  productsError = '';

  constructor(
    private _route: ActivatedRoute,
    private _businessService: BusinessService,
    private _categoryService: BusinessCategoryService,
    private _productService: ProductService,
  ) {}

  ngOnInit(): void {
    this._loadBusiness();
  }

  getBusinessImage(): string {
    if (!this.business) {
      return resolveImageUrl(null, 'متجر');
    }
    return resolveImageUrl(this.business.logo, this.business.businessName || 'متجر');
  }

  selectCategory(categoryId: number): void {
    if (this.selectedCategoryId === categoryId) {
      return;
    }
    this.selectedCategoryId = categoryId;
    this._loadProducts(categoryId);
  }

  clearSelectedCategory(): void {
    this.selectedCategoryId = null;
    this.products = [];
    this.productsError = '';
  }

  getProductImage(product: Product): string {
    return getImageUrl(product.imageUrls, product.itemName);
  }

  getSelectedCategoryName(): string {
    const cat = this.categories.find((c) => c.businessCategoryId === this.selectedCategoryId);
    return cat ? cat.categoriesName : '';
  }

  private _loadBusiness(): void {
    const id = Number(this._route.snapshot.paramMap.get('id'));
    if (!id) {
      this.errorMessage = 'معرّف المنشأة غير صحيح.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this._businessService
      .getBusinessById(id)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: Business) => {
          this.business = response ?? null;
          if (this.business) {
            this._loadCategories(this.business.businessId);
          }
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل بيانات المتجر.';
        },
      });
  }

  private _loadCategories(businessId: number): void {
    this._categoryService.getByBusinessId(businessId).subscribe({
      next: (response: BusinessCategory[]) => {
        this.categories = response ?? [];

        if (this.categories.length > 0) {
          this.selectCategory(this.categories[0].businessCategoryId);
        }
      },
      error: (error: HttpErrorResponse) => {
        this.categories = [];
      },
    });
  }

  private _loadProducts(categoryId: number): void {
    this.isLoadingProducts = true;
    this.productsError = '';
    this.products = [];

    this._productService
      .getByCategoryId(categoryId)
      .pipe(
        finalize(() => {
          this.isLoadingProducts = false;
        }),
      )
      .subscribe({
        next: (response: Product[]) => {
          this.products = response ?? [];
        },
        error: (error: HttpErrorResponse) => {
          this.productsError = 'تعذر تحميل منتجات هذا القسم.';
          this.products = [];
        },
      });
  }
}
