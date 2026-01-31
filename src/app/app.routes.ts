import { Routes } from '@angular/router';
import { ProductListComponent } from './components/product-list/product-list'; 
import { ProductFormComponent } from './components/product-form/product-form'; 
import { ProductDetailsComponent } from './components/product-details/product-details'; 
export const routes: Routes = [
  { path: '', component: ProductListComponent },
  { path: 'edit/:id', component: ProductFormComponent },
  { path: 'details/:id', component: ProductDetailsComponent },
  { path: '**', redirectTo: '' }
];