import { ApiService } from './api';
import type { Product, ProductFilters, ProductListResponse } from '../types';

export interface ProductApiServiceInterface {
  getProducts(filters?: Partial<ProductFilters>): Promise<ProductListResponse>;
  getProductById(id: string): Promise<Product>;
}

export class ProductApiService extends ApiService {
  static async getProducts(filters?: Partial<ProductFilters>): Promise<ProductListResponse> {
    const params = new URLSearchParams();
    
    if (filters?.q) params.append('q', filters.q);
    if (filters?.min) params.append('min', filters.min.toString());
    if (filters?.max) params.append('max', filters.max.toString());
    if (filters?.inStock !== undefined && filters?.inStock !== null) params.append('inStock', filters.inStock.toString());
    if (filters?.rarity) params.append('rarity', filters.rarity);
    if (filters?.sort) params.append('sort', filters.sort);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    return this.request<ProductListResponse>(`/api/products?${params}`);
  }

  static async getProductById(id: string): Promise<Product> {
    return this.request<Product>(`/api/products/${id}`);
  }
}