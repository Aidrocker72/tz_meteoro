import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Product, ProductFilters, Pagination, CartItem, User, AuthResponse, CustomerInfo } from '../types';


export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(null);
  const isAuthenticated = ref<boolean>(false);

  const login = (userData: AuthResponse) => {
    user.value = userData.user;
    token.value = userData.token;
    isAuthenticated.value = true;
  };

  const logout = () => {
    user.value = null;
    token.value = null;
    isAuthenticated.value = false;
  };

  return {
    user,
    token,
    isAuthenticated,
    login,
    logout
  };
});


export const useProductStore = defineStore('products', () => {
  const products = ref<Product[]>([]);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);
  const filters = ref<ProductFilters>({
    q: '',
    min: 0,
    max: 10000,
    inStock: null as boolean | null, 
    rarity: '',
    sort: 'price_asc',
    page: 1,
    limit: 20
  });
  const pagination = ref<Pagination>({
    total: 0,
    page: 1,
    limit: 20
  });

  const filteredProducts = computed(() => products.value);
  const currentFilters = computed(() => filters.value);

  
  const setProducts = (newProducts: Product[], newPagination: Pagination) => {
    products.value = newProducts;
    pagination.value = newPagination;
  };

  
  const setProduct = (product: Product) => {
    const index = products.value.findIndex(p => p.id === product.id);
    if (index !== -1) {
      products.value[index] = { ...products.value[index], ...product };
    } else {
      products.value.push({ ...product });
    }
  };

  
  const setError = (errorMessage: string | null) => {
    error.value = errorMessage;
  };

  
  const setLoading = (isLoading: boolean) => {
    loading.value = isLoading;
  };

  const setFilter = (key: keyof ProductFilters, value: any) => {
    filters.value = { ...filters.value, [key]: value };
    
    if (key !== 'page') {
      filters.value.page = 1;
    }
  };

  const resetFilters = () => {
    filters.value = {
      q: '',
      min: 0,
      max: 10000,
      inStock: null,
      rarity: '',
      sort: 'price_asc',
      page: 1,
      limit: 20
    };
  };

  
  const updateProductFromWS = (payload: any) => {
    
    const { id, changes } = payload;
    const index = products.value.findIndex((p: Product) => p.id === id);
    if (index !== -1) {
      products.value[index] = { ...products.value[index], ...changes };
    }
  };

  return {
    products,
    loading,
    error,
    filters,
    pagination,
    filteredProducts,
    currentFilters,
    setProducts,
    setProduct,
    setError,
    setLoading,
    setFilter,
    resetFilters,
    updateProductFromWS
  };
});


export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([]);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  const itemCount = computed(() => {
    if (!items.value || !Array.isArray(items.value)) return 0;
    return items.value.reduce((total: number, item: CartItem) => total + item.quantity, 0);
  });
  
  const subtotal = computed(() => {
    if (!items.value || !Array.isArray(items.value)) return 0;
    return items.value.reduce((sum: number, cartItem: CartItem) => {
      
      
      return sum + (cartItem.price * cartItem.quantity || 0);
    }, 0);
  });

  
  const setCart = (newItems: CartItem[]) => {
    console.log(newItems);
    items.value = newItems;
  };

  
  const addItem = (item: CartItem) => {
    const existingItem = items.value.find(i => i.productId === item.productId);
    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      items.value.push(item);
    }
  };

  
  const updateItem = (productId: string, quantity: number) => {
    const existingItem = items.value.find(i => i.productId === productId);
    if (existingItem) {
      if (quantity <= 0) {
        removeItemFromCart(productId);
      } else {
        existingItem.quantity = quantity;
      }
    }
  };

  
  const removeItemFromCart = (productId: string) => {
    items.value = items.value.filter(i => i.productId !== productId);
  };

  
  const clearCart = () => {
    items.value = [];
  };

  
  const setError = (errorMessage: string | null) => {
    error.value = errorMessage;
  };

  
  const setLoading = (isLoading: boolean) => {
    loading.value = isLoading;
  };

  
  const updateCartFromWS = (payload: any) => {
    
    const { cart } = payload;
    if (cart && Array.isArray(cart.items)) {
      items.value = cart.items;
    }
  };

  
  const checkout = async (customerInfo: CustomerInfo) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ customer: customerInfo })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        
        items.value = [];
        return { success: true, orderId: data.orderId };
      } else {
        throw new Error(data.error || 'Failed to checkout');
      }
    } catch (error: any) {
      error.value = error.message;
      return { success: false, error: error.message };
    } finally {
      loading.value = false;
    }
  };

  return {
    items,
    loading,
    error,
    itemCount,
    subtotal,
    setCart,
    addItem,
    updateItem,
    removeItemFromCart,
    clearCart,
    setError,
    setLoading,
    updateCartFromWS,
    checkout
  };
});