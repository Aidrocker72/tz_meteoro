import { ApiService } from './api';
import type { CartItem, CustomerInfo, CheckoutResponse } from '../types';

export interface CartApiServiceInterface {
  getCart(): Promise<CartItem[]>;
  addToCart(productId: string, quantity: number): Promise<CartItem[]>;
  updateCartItem(productId: string, quantity: number): Promise<CartItem[]>;
  removeFromCart(productId: string): Promise<CartItem[]>;
  checkout(customerInfo: CustomerInfo): Promise<CheckoutResponse>;
}

export class CartApiService extends ApiService {
  static async getCart(): Promise<CartItem[]> {
    return this.request<CartItem[]>('/api/cart');
  }

  static async addToCart(productId: string, quantity: number): Promise<CartItem[]> {
    return this.request<CartItem[]>('/api/cart/add', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  static async updateCartItem(productId: string, quantity: number): Promise<CartItem[]> {
    return this.request<CartItem[]>('/api/cart/update', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  static async removeFromCart(productId: string): Promise<CartItem[]> {
    return this.request<CartItem[]>('/api/cart/remove', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    });
  }

  static async checkout(customerInfo: CustomerInfo): Promise<CheckoutResponse> {
    return this.request<CheckoutResponse>('/api/checkout', {
      method: 'POST',
      body: JSON.stringify({ customer: customerInfo }),
    });
  }
}