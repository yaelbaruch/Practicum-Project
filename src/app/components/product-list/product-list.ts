import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ApiService } from '../../services/api-exec';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-list.html',
})
export class ProductListComponent implements OnInit {
  private api = inject(ApiService);
  
  products = signal<any[]>([]);
  searchText = signal('');

  filteredProducts = computed(() => {
    const term = this.searchText().toLowerCase();
    return this.products().filter(p => p.Name.toLowerCase().includes(term));
  });

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.api.execute<any>('sp_Products_GetAll').subscribe(data => {
      this.products.set(data);
    });
  }
}
