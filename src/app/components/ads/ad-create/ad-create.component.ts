import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Category } from '../../../models/category.model';
import { Region } from '../../../models/region.model';
import { AdService } from '../../../services/ad.service';
import { CategoryService } from '../../../services/category.service';
import { RegionService } from '../../../services/region.service';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-ad-create',
  imports: [HeaderComponent, FooterComponent, FormsModule],
  templateUrl: './ad-create.component.html',
  styleUrl: './ad-create.component.css',
})
export class AdCreateComponent implements OnInit {
  mainCategories: Category[] = [];
  subCategories: Category[] = [];
  regions: Region[] = [];
  selectedImages: File[] = [];
  imagePreviews: string[] = [];

  mainCategoryId: number | null = null;
  subCategoryId: number | null = null;
  regionId: number | null = null;
  title = '';
  price: number | null = null;
  description = '';
  content = '';

  isLoading = false;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private _adService: AdService,
    private _categoryService: CategoryService,
    private _regionService: RegionService,
    private _router: Router,
  ) {}

  ngOnInit(): void {
    this._loadMainCategories();
    this._loadRegions();
  }

  onMainCategoryChange(): void {
    const mainCategoryId = this.mainCategoryId ? Number(this.mainCategoryId) : 0;
    this.subCategories = [];
    this.subCategoryId = null;

    if (mainCategoryId) {
      this._loadSubCategories(mainCategoryId);
    }
  }

  onImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    this.errorMessage = '';

    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        this.errorMessage = 'بعض الصور نوعها غير مدعوم (المسموح JPG/PNG/WEBP).';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'حجم إحدى الصور أكبر من 5MB.';
        return;
      }
    }

    this.selectedImages = files;
    this.imagePreviews = files.map((file) => URL.createObjectURL(file));
  }

  removeImage(index: number): void {
    this.selectedImages = this.selectedImages.filter((_, i) => i !== index);
    this.imagePreviews = this.imagePreviews.filter((_, i) => i !== index);
  }

  onSubmit(): void {
    if (!this.mainCategoryId || !this.regionId) {
      this.errorMessage = 'يرجى اختيار القسم الرئيسي والمنطقة.';
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formData = this._buildFormData();
    this._adService
      .createAd(formData)
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
        }),
      )
      .subscribe({
        next: () => {
          this.successMessage = 'تم نشر الإعلان بنجاح.';
          this.resetForm();
          setTimeout(() => this._router.navigate(['/account/ads']), 800);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر نشر الإعلان. تأكد من البيانات المطلوبة وحاول مرة أخرى.';
        },
      });
  }

  private resetForm(): void {
    this.mainCategoryId = null;
    this.subCategoryId = null;
    this.regionId = null;
    this.title = '';
    this.price = null;
    this.description = '';
    this.content = '';
    this.subCategories = [];
    this.selectedImages = [];
    this.imagePreviews = [];
  }

  private _buildFormData(): FormData {
    const categoryId = this.subCategoryId ? Number(this.subCategoryId) : Number(this.mainCategoryId);
    const formData = new FormData();

    formData.append('CategoryId', String(categoryId));
    formData.append('RegionId', String(this.regionId));

    if (this.title) {
      formData.append('Title', this.title);
    }
    if (this.price !== null && this.price !== undefined) {
      formData.append('Price', String(this.price));
    }
    if (this.description) {
      formData.append('Description', this.description);
    }
    if (this.content) {
      formData.append('Content', this.content);
    }

    for (const image of this.selectedImages) {
      formData.append('Images', image);
    }

    return formData;
  }

  private _loadMainCategories(): void {
    this.isLoading = true;
    this._categoryService
      .getMainCategories()
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: Category[]) => {
          this.mainCategories = (response ?? []).filter((c) => c.isActive);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل الأقسام.';
        },
      });
  }

  private _loadSubCategories(parentCategoryId: number): void {
    this._categoryService.getCategoryChildren(parentCategoryId).subscribe({
      next: (response: Category[]) => {
        this.subCategories = response ?? [];
      },
      error: (error: HttpErrorResponse) => {
        this.subCategories = [];
      },
    });
  }

  private _loadRegions(): void {
    this._regionService.getRegions().subscribe({
      next: (response: Region[]) => {
        this.regions = response ?? [];
      },
      error: (error: HttpErrorResponse) => {
        this.regions = [];
      },
    });
  }
}
