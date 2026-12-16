import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Category } from '../../../models/category.model';
import { CategoryService } from '../../../services/category.service';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-category-details',
  imports: [HeaderComponent, FooterComponent, RouterLink],
  templateUrl: './category-details.component.html',
  styleUrl: './category-details.component.css',
})
export class CategoryDetailsComponent implements OnInit {
  category: Category | null = null;
  subCategories: Category[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(
    private _route: ActivatedRoute,
    private _categoryService: CategoryService,
  ) {}

  ngOnInit(): void {
    this._loadCategoryPage();
  }

  private _loadCategoryPage(): void {
    const categoryId = this._getCategoryIdFromRoute();

    if (!categoryId) {
      this.errorMessage = 'معرّف القسم غير صالح.';
      return;
    }

    this._loadCategoryDetails(categoryId);
    this._loadSubCategories(categoryId);
  }

  private _getCategoryIdFromRoute(): number | null {
    const idParam = this._route.snapshot.paramMap.get('id');
    const categoryId = Number(idParam);

    if (!idParam || isNaN(categoryId) || categoryId <= 0) {
      return null;
    }

    return categoryId;
  }

  private _loadCategoryDetails(categoryId: number): void {
    this._categoryService.getCategoryById(categoryId).subscribe({
      next: (response: Category) => {
        this.category = response ?? null;
      },
      error: (error: HttpErrorResponse) => {
        this.category = null;
      },
    });
  }

  private _loadSubCategories(categoryId: number): void {
    this.isLoading = true;
    this.errorMessage = '';

    this._categoryService
      .getCategoryChildren(categoryId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: Category[]) => {
          this.subCategories = response ?? [];
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل الأقسام الفرعية حالياً.';
          this.subCategories = [];
        },
      });
  }
}
