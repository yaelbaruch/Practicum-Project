import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api-exec';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-form.html',
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  router = inject(Router); 

  productForm: FormGroup;
  
  categories = signal<any[]>([]);
  suppliers = signal<any[]>([]);
  products = signal<any[]>([]); 
  
  isEditMode = signal(false);
  productId = 0;
  imagePreview = signal<string | null>(null);

  constructor() {
    this.productForm = this.fb.group({
      Name: ['', [Validators.required]],
      Description: [''],
      Price: [0, [Validators.required, Validators.min(1)]],
      CategoryId: ['', Validators.required],
      SupplierId: ['', Validators.required],
      ProductImage: [null]
    });
  }

  ngOnInit() {
    this.setBackupData();

    this.loadListsFromDB();
    this.loadProducts();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== '0') {
      this.productId = +idParam;
      this.isEditMode.set(true);
      this.loadProductData();
    }
  }

  private setBackupData() {
    this.categories.set([
      { CategoryId: 1, CategoryName: 'ציוד כושר' },
      { CategoryId: 2, CategoryName: 'תוספי תזונה' },
      { CategoryId: 3, CategoryName: 'אביזרים' }
    ]);

    this.suppliers.set([
      { SupplierId: 1, SupplierName: 'ספק ראשי - Fitness' },
      { SupplierId: 2, SupplierName: 'ספורט ישיר' }
    ]);
  }

  loadProducts() {
    this.api.execute<any>('sp_Products_GetAll').subscribe({
      next: (res) => { if (res) this.products.set(res); },
      error: (err: any) => console.error('Error loading products', err)
    });
  }

  private loadListsFromDB() {
    this.api.execute<any>('sp_Categories_GetAll').subscribe({
      next: (res) => {
        if (res && res.length > 0) this.categories.set(res);
      },
      error: (err: any) => console.error('Categories API failed', err)
    });

    this.api.execute<any>('sp_Suppliers_GetAll').subscribe({
      next: (res) => {
        if (res && res.length > 0) this.suppliers.set(res);
      },
      error: (err: any) => console.error('Suppliers API failed', err)
    });
  }

  loadProductData() {
    this.api.execute<any>('sp_Products_GetById', { Id: this.productId }).subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          this.productForm.patchValue(res[0]);
          if (res[0].ProductImage) {
            this.imagePreview.set('data:image/png;base64,' + res[0].ProductImage);
          }
        }
      },
      error: (err: any) => console.error(err)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        this.productForm.patchValue({ ProductImage: base64 });
        this.imagePreview.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  save() {
    if (this.productForm.invalid) {
      alert('נא למלא את כל שדות החובה');
      return;
    }

    const procedureName = this.isEditMode() ? 'sp_Products_Update' : 'sp_Products_Create';
    const params = { ...this.productForm.getRawValue() };
    
    if (this.isEditMode()) {
      params.Id = this.productId;
    }

    this.api.execute(procedureName, params).subscribe({
      next: () => {
        alert('המוצר נשמר בהצלחה!');
        this.loadProducts(); 
        this.productForm.reset();
        this.imagePreview.set(null);
        if (this.isEditMode()) this.router.navigate(['/']);
      },
      error: (err: any) => {
        console.error('Save error:', err);
        alert('שגיאה בשמירה: ' + (err.error?.error || err.message));
      }
    });
  }
}