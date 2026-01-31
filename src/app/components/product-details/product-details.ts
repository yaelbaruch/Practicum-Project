import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api-exec';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    @if (product(); as p) {
      <div class="details-card">
        <h2>{{p.Name}}</h2>
        @if (p.ProductImage) {
          <img [src]="'data:image/png;base64,' + p.ProductImage" style="max-width: 200px;">
        }
        <p><strong>תיאור:</strong> {{p.Description}}</p>
        <p><strong>מחיר:</strong> {{p.Price}} ₪</p>
        <p><strong>קטגוריה:</strong> {{p.CategoryName}}</p>
        <p><strong>ספק:</strong> {{p.SupplierName}}</p>
        <button routerLink="/">חזרה לרשימה</button>
      </div>
    }
  `
})
export class ProductDetailsComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  product = signal<any>(null);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.api.execute<any>('sp_Products_GetById', { Id: id }).subscribe(res => {
      this.product.set(res[0]);
    });
  }
}