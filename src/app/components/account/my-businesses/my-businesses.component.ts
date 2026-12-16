import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Business } from '../../../models/business.model';
import { BusinessCategory } from '../../../models/business-category.model';
import { Product } from '../../../models/product.model';
import { Region } from '../../../models/region.model';
import { AuthService } from '../../../services/auth.service';
import { BusinessService } from '../../../services/business.service';
import { BusinessCategoryService } from '../../../services/business-category.service';
import { ProductService } from '../../../services/product.service';
import { RegionService } from '../../../services/region.service';
import { resolveImageUrl, getImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-my-businesses',
  imports: [HeaderComponent, FooterComponent, FormsModule],
  templateUrl: './my-businesses.component.html',
  styleUrl: './my-businesses.component.css',
})
export class MyBusinessesComponent implements OnInit {
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  userId: number | null = null;
  business: Business | null = null;
  regions: Region[] = [];

  categories: BusinessCategory[] = [];
  products: Product[] = [];
  selectedCategoryId: number | null = null;

  businessName = '';
  businessRegionId: number | null = null;
  businessDescription = '';
  businessPhoneNumber = '';
  businessAddress = '';

  categoryName = '';

  productCategoryId: number | null = null;
  productItemName = '';
  productDescription = '';
  productPrice: number | null = 0;

  selectedLogo: File | null = null;
  selectedProductImages: File[] = [];

  editingCategoryId: number | null = null;
  editingProductId: number | null = null;

  constructor(
    private _authService: AuthService,
    private _businessService: BusinessService,
    private _categoryService: BusinessCategoryService,
    private _productService: ProductService,
    private _regionService: RegionService,
  ) {}

  ngOnInit(): void {
    this.userId = this._authService.getCurrentUserId();
    if (!this.userId) {
      this.errorMessage = 'يجب تسجيل الدخول أولاً.';
      return;
    }
    this._loadRegions();
    this._loadMyBusiness();
  }

  getBusinessLogoUrl(): string {
    if (!this.business) {
      return resolveImageUrl(null, 'متجري');
    }
    return resolveImageUrl(this.business.logo, this.business.businessName || 'متجري');
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedLogo = input.files?.[0] ?? null;
  }

  createBusiness(): void {
    if (!this.userId) {
      this.errorMessage = 'يجب تسجيل الدخول أولاً.';
      return;
    }

    if (!this.businessName || !this.businessRegionId) {
      this.errorMessage = 'يرجى إدخال اسم المنشأة واختيار المنطقة.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this._businessService
      .createBusiness(
        {
          regionId: Number(this.businessRegionId),
          businessName: this.businessName,
          description: this.businessDescription,
          phoneNumber: this.businessPhoneNumber,
          address: this.businessAddress,
        },
        this.selectedLogo,
      )
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (res) => {
          this.successMessage = res.message || 'تم إنشاء المنشأة بنجاح.';
          this.selectedLogo = null;
          this._loadMyBusiness();
        },
        error: () => {
          this.errorMessage = 'تعذر إنشاء المنشأة.';
        },
      });
  }

  updateBusiness(): void {
    if (!this.business) {
      return;
    }

    if (!this.businessName || !this.businessRegionId) {
      this.errorMessage = 'يرجى إدخال اسم المنشأة واختيار المنطقة.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this._businessService
      .updateBusiness(this.business.businessId, {
        regionId: Number(this.businessRegionId),
        businessName: this.businessName,
        description: this.businessDescription,
        phoneNumber: this.businessPhoneNumber,
        address: this.businessAddress,
      })
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (res) => {
          this.successMessage = res.message || 'تم تحديث المنشأة.';
          this._loadMyBusiness();
        },
        error: () => {
          this.errorMessage = 'تعذر تحديث المنشأة.';
        },
      });
  }

  uploadLogo(): void {
    if (!this.business || !this.selectedLogo) {
      this.errorMessage = 'اختر صورة الشعار أولاً.';
      return;
    }
    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';
    this._businessService
      .updateLogo(this.business.businessId, this.selectedLogo)
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (res) => {
          this.successMessage = res.message || 'تم تحديث الشعار.';
          this.selectedLogo = null;
          this._loadMyBusiness();
        },
        error: () => {
          this.errorMessage = 'تعذر رفع الشعار.';
        },
      });
  }

  saveCategory(): void {
    if (!this.business) {
      return;
    }

    if (!this.categoryName.trim()) {
      this.errorMessage = 'يرجى إدخال اسم القسم.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const name = this.categoryName.trim();

    const request$ = this.editingCategoryId
      ? this._categoryService.update(this.editingCategoryId, { categoriesName: name })
      : this._categoryService.create({
          businessId: this.business.businessId,
          categoriesName: name,
        });

    request$
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (res) => {
          this.successMessage = res.message || 'تم حفظ القسم.';
          this.categoryName = '';
          this.editingCategoryId = null;
          this._loadCategories();
        },
        error: () => {
          this.errorMessage = 'تعذر حفظ القسم.';
        },
      });
  }

  editCategory(category: BusinessCategory): void {
    this.editingCategoryId = category.businessCategoryId;
    this.categoryName = category.categoriesName;
  }

  cancelCategoryEdit(): void {
    this.editingCategoryId = null;
    this.categoryName = '';
  }

  deleteCategory(category: BusinessCategory): void {
    if (!confirm(`هل أنت متأكد من حذف قسم "${category.categoriesName}"؟`)) {
      return;
    }
    this.isSaving = true;
    this._categoryService
      .delete(category.businessCategoryId)
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (res) => {
          this.successMessage = res.message || 'تم حذف القسم.';
          this._loadCategories();
        },
        error: () => {
          this.errorMessage = 'تعذر حذف القسم.';
        },
      });
  }

  onProductImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedProductImages = Array.from(input.files ?? []);
  }

  saveProduct(): void {
    if (!this.business) {
      return;
    }

    if (!this.productCategoryId || !this.productItemName.trim() || this.productPrice === null || this.productPrice < 0) {
      this.errorMessage = 'يرجى إدخال بيانات المنتج المطلوبة.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.editingProductId) {
      this._productService
        .updateProduct(this.editingProductId, {
          businessCategoryId: Number(this.productCategoryId),
          itemName: this.productItemName,
          description: this.productDescription || '',
          price: Number(this.productPrice),
        })
        .pipe(
          finalize(() => {
            this.isSaving = false;
          }),
        )
        .subscribe({
          next: (res) => {
            this.successMessage = res.message || 'تم تحديث المنتج.';
            this.resetProductForm();
            this._loadProducts();
          },
          error: () => {
            this.errorMessage = 'تعذر تحديث المنتج.';
          },
        });
    } else {
      const formData = new FormData();

      formData.append('BusinessCategoryId', String(this.productCategoryId));
      formData.append('ItemName', this.productItemName);
      formData.append('Description', this.productDescription || '');
      formData.append('Price', String(this.productPrice));

      for (const img of this.selectedProductImages) {
        formData.append('Images', img);
      }

      this._productService
        .createProduct(formData)
        .pipe(
          finalize(() => {
            this.isSaving = false;
          }),
        )
        .subscribe({
          next: (res) => {
            this.successMessage = res.message || 'تم إضافة المنتج.';
            this.resetProductForm();
            this._loadProducts();
          },
          error: () => {
            this.errorMessage = 'تعذر إضافة المنتج.';
          },
        });
    }
  }

  editProduct(product: Product): void {
    this.editingProductId = product.businessItemId;
    this.productCategoryId = product.businessCategoryId;
    this.productItemName = product.itemName;
    this.productDescription = product.description || '';
    this.productPrice = product.price;
  }

  resetProductForm(): void {
    this.editingProductId = null;
    this.selectedProductImages = [];
    this.productCategoryId = null;
    this.productItemName = '';
    this.productDescription = '';
    this.productPrice = 0;
  }

  deleteProduct(product: Product): void {
    if (!confirm(`هل أنت متأكد من حذف المنتج "${product.itemName}"؟`)) {
      return;
    }
    this.isSaving = true;
    this._productService
      .deleteProduct(product.businessItemId)
      .pipe(
        finalize(() => {
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (res) => {
          this.successMessage = res.message || 'تم حذف المنتج.';
          this._loadProducts();
        },
        error: () => {
          this.errorMessage = 'تعذر حذف المنتج.';
        },
      });
  }

  getProductImage(product: Product): string {
    return getImageUrl(product.imageUrls, product.itemName);
  }

  getCategoryName(categoryId: number): string {
    const cat = this.categories.find((c) => c.businessCategoryId === categoryId);
    return cat ? cat.categoriesName : '';
  }

  private _loadRegions(): void {
    this._regionService.getRegions().subscribe({
      next: (res) => {
        this.regions = res ?? [];
      },
      error: () => {
        this.regions = [];
      },
    });
  }

  private _loadMyBusiness(): void {
    if (!this.userId) return;
    this.isLoading = true;
    this.errorMessage = '';

    this._businessService
      .getBusinessByUser(this.userId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (res: Business) => {
          this.business = res ?? null;
          if (this.business) {
            this.businessName = this.business.businessName;
            this.businessRegionId = this.business.regionId;
            this.businessDescription = this.business.description;
            this.businessPhoneNumber = this.business.phoneNumber;
            this.businessAddress = this.business.address;
            this._loadCategories();
          }
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 404) {
            this.business = null;
          } else {
            this.errorMessage = 'تعذر تحميل بيانات المنشأة.';
          }
        },
      });
  }

  private _loadCategories(): void {
    if (!this.business) return;
    this._categoryService.getByBusinessId(this.business.businessId).subscribe({
      next: (res) => {
        this.categories = res ?? [];
        this._loadProducts();
      },
      error: () => {
        this.categories = [];
      },
    });
  }

  private _loadProducts(): void {
    if (!this.business || this.categories.length === 0) {
      this.products = [];
      return;
    }

    this.products = [];
    for (const cat of this.categories) {
      this._productService.getByCategoryId(cat.businessCategoryId).subscribe({
        next: (res) => {
          const items = res ?? [];
          this.products = [...this.products, ...items];
        },
        error: () => {},
      });
    }
  }
}
