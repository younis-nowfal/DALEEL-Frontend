import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Product } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';
import { getImageUrl } from '../../../shared/image-url';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-items-list',
  imports: [HeaderComponent, FooterComponent, RouterLink],
  templateUrl: './items-list.component.html',
  styleUrl: './items-list.component.css',
})
export class ItemsListComponent implements OnInit {
  products: Product[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  getProductImage(product: Product): string {
    return getImageUrl(product.imageUrls, product.itemName || 'منتج');
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService
      .getProducts()
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response: Product[]) => {
          this.products = response ?? [];
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = 'تعذر تحميل المنتجات حالياً.';
          this.products = [];
        },
      });
  }
}
