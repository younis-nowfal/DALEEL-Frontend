import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Product } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';
import { getImageUrl, resolveImageUrl } from '../../../shared/image-url';
import { DatePipe } from '@angular/common';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-item-details',
  imports: [HeaderComponent, FooterComponent, RouterLink, DatePipe],
  templateUrl: './item-details.component.html',
  styleUrl: './item-details.component.css',
})
export class ItemDetailsComponent implements OnInit {
  product: Product | null = null;
  selectedImage = '';
  isLoading = false;
  errorMessage = '';

  constructor(
    private _route: ActivatedRoute,
    private _productService: ProductService,
  ) {}

  ngOnInit(): void {
    this._loadProduct();
  }

  getProductImage(): string {
    if (this.selectedImage) {
      return this.selectedImage;
    }
    if (!this.product) {
      return getImageUrl([], 'منتج');
    }
    return getImageUrl(this.product.imageUrls, this.product.itemName || 'منتج');
  }

  getImages(): string[] {
    if (!this.product) {
      return [getImageUrl([], 'منتج')];
    }
    const name = this.product.itemName || 'منتج';
    const urls = (this.product.imageUrls || []).filter((url) => !!url);
    if (urls.length === 0) {
      return [getImageUrl([], name)];
    }
    return urls;
  }

  selectImage(url: string): void {
    this.selectedImage = url;
  }

  private _loadProduct(): void {
    const id = Number(this._route.snapshot.paramMap.get('id'));
    if (!id) {
      this.errorMessage = 'معرّف المنتج غير صحيح.';
      return;
    }
    this.isLoading = true;
    this._productService
      .getProductById(id)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: Product) => {
          this.product = response ?? null;
          const imgs = this.getImages();
          this.selectedImage = imgs.length > 0 ? imgs[0] : '';
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل تفاصيل المنتج.';
        },
      });
  }
}
