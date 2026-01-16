
export interface Product {
  id: string;
  name: string;
  price: number;
  rarity: string;
  inStock: boolean;
  tags: string[];
  image?: string;
  updatedAt: string;
}


export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  name: string;
  image?: string;
  inStock?: boolean;
}


export interface User {
  id: string;
  nickname: string;
  avatar?: string;
}


export interface AuthResponse {
  token: string;
  user: User;
}


export interface ProductFilters {
  q: string;
  min: number;
  max: number;
  inStock: boolean | null;
  rarity: string;
  sort: string;
  page: number;
  limit: number;
}


export interface Pagination {
  total: number;
  page: number;
  limit: number;
}


export interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
}

export interface ProductListResponseWithPagination {
  items: Product[];
  pagination: Pagination;
}




export interface CustomerInfo {
  name: string;
  email?: string;
  phone?: string;
  comment?: string;
}

export interface CheckoutResponse {
  orderId: string;
  message: string;
}