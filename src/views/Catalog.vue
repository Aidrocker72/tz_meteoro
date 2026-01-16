<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold text-gray-900">Каталог ножей</h1>
      <p class="text-gray-600">{{ productStore.pagination.total }} товаров</p>
    </div>

    <!-- Фильтры -->
    <div class="bg-white p-6 rounded-lg shadow mb-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Поиск -->
        <div>
          <label for="search" class="block text-sm font-medium text-gray-700 mb-1">Поиск</label>
          <input
            id="search"
            type="text"
            v-model="productStore.filters.q"
            @input="applyFilters"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Поиск..."
          />
        </div>

        <!-- Минимальная цена -->
        <div>
          <label for="min-price" class="block text-sm font-medium text-gray-700 mb-1">Мин. цена</label>
          <input
            id="min-price"
            type="number"
            v-model.number="productStore.filters.min"
            @input="applyFilters"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="0"
          />
        </div>

        <!-- Максимальная цена -->
        <div>
          <label for="max-price" class="block text-sm font-medium text-gray-700 mb-1">Макс. цена</label>
          <input
            id="max-price"
            type="number"
            v-model.number="productStore.filters.max"
            @input="applyFilters"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="10000"
          />
        </div>

        <!-- Наличие -->
        <div>
          <label for="in-stock" class="block text-sm font-medium text-gray-700 mb-1">Наличие</label>
          <select
            id="in-stock"
            v-model="productStore.filters.inStock"
            @change="applyFilters"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option :value="null">Все</option>
            <option :value="true">В наличии</option>
            <option :value="false">Нет в наличии</option>
          </select>
        </div>

        <!-- Редкость -->
        <div>
          <label for="rarity" class="block text-sm font-medium text-gray-700 mb-1">Редкость</label>
          <select
            id="rarity"
            v-model="productStore.filters.rarity"
            @change="applyFilters"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Все</option>
            <option value="consumer">Consumer</option>
            <option value="industrial">Industrial</option>
            <option value="mil-spec">Mil-Spec</option>
            <option value="restricted">Restricted</option>
            <option value="classified">Classified</option>
            <option value="covert">Covert</option>
          </select>
        </div>

        <!-- Сортировка -->
        <div>
          <label for="sort" class="block text-sm font-medium text-gray-700 mb-1">Сортировка</label>
          <select
            id="sort"
            v-model="productStore.filters.sort"
            @change="applyFilters"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="price_asc">Цена (по возрастанию)</option>
            <option value="price_desc">Цена (по убыванию)</option>
          </select>
        </div>
      </div>

      <div class="mt-4 flex justify-end">
        <button
          @click="resetFilters"
          class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Сбросить фильтры
        </button>
      </div>
    </div>

    <!-- Состояние загрузки -->
    <div v-if="productStore.loading" class="flex justify-center my-12">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
    </div>

    <!-- Ошибка -->
    <div v-else-if="productStore.error" class="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm text-red-700">
            {{ productStore.error }}
          </p>
        </div>
      </div>
    </div>

    <!-- Пустое состояние -->
    <div v-else-if="productStore.products.length === 0" class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">Товары не найдены</h3>
      <p class="mt-1 text-sm text-gray-500">Попробуйте изменить параметры фильтрации.</p>
      <div class="mt-6">
        <button
          @click="resetFilters"
          class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Сбросить фильтры
        </button>
      </div>
    </div>

    <!-- Список товаров -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <ProductCard
        v-for="product in productStore.products"
        :key="product.id"
        :product="product"
      />
    </div>

    <!-- Пагинация -->
    <div v-if="!productStore.loading && productStore.products.length > 0" class="mt-8 flex items-center justify-between">
      <div class="text-sm text-gray-700">
        Показано <span class="font-medium">{{ (productStore.filters.page - 1) * productStore.filters.limit + 1 }}</span> до 
        <span class="font-medium">{{ Math.min(productStore.filters.page * productStore.filters.limit, productStore.pagination.total) }}</span> из 
        <span class="font-medium">{{ productStore.pagination.total }}</span> товаров
      </div>
      <div class="flex space-x-2">
        <button
          @click="goToPage(productStore.filters.page - 1)"
          :disabled="productStore.filters.page <= 1"
          class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Предыдущая
        </button>
        <button
          @click="goToPage(productStore.filters.page + 1)"
          :disabled="productStore.filters.page >= totalPages"
          class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Следующая
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { useProductStore, useCartStore } from '@/stores';
import ProductCard from '@/components/ProductCard.vue';
import { useToast } from '@/composables/useToast';
import { ProductApiService } from '@/services/productApi';
import { CartApiService } from '@/services/cartApi';

const productStore = useProductStore();
const cartStore = useCartStore();
const { showToast } = useToast();

const totalPages = computed<number>(() => {
  return Math.ceil(productStore.pagination.total / productStore.filters.limit);
});

const applyFilters = async (): Promise<void> => {
  
  productStore.setLoading(true);
  
  try {
    
    if (productStore.filters.page !== 1) {
      productStore.setFilter('page', 1);
    }
    
    
    const response = await ProductApiService.getProducts(productStore.currentFilters);
    
    
    productStore.setProducts(response.items, {
      total: response.total,
      page: response.page,
      limit: response.limit
    });
    productStore.setError(null);
  } catch (error: any) {
    productStore.setError(error.message || 'Ошибка загрузки товаров');
    showToast('Ошибка загрузки товаров', 'error');
  } finally {
    productStore.setLoading(false);
  }
};

const resetFilters = async (): Promise<void> => {
  productStore.resetFilters();
  
  productStore.setLoading(true);
  
  try {
    
    const response = await ProductApiService.getProducts(productStore.currentFilters);
    
    
    productStore.setProducts(response.items, {
      total: response.total,
      page: response.page,
      limit: response.limit
    });
    productStore.setError(null);
  } catch (error: any) {
    productStore.setError(error.message || 'Ошибка загрузки товаров');
    showToast('Ошибка загрузки товаров', 'error');
  } finally {
    productStore.setLoading(false);
  }
};

const goToPage = async (page: number): Promise<void> => {
  if (page >= 1 && page <= totalPages.value) {
    productStore.setFilter('page', page);
    
    productStore.setLoading(true);
    
    try {
      
      const response = await ProductApiService.getProducts(productStore.currentFilters);
      
      
      productStore.setProducts(response.items, {
        total: response.total,
        page: response.page,
        limit: response.limit
      });
      productStore.setError(null);
    } catch (error: any) {
      productStore.setError(error.message || 'Ошибка загрузки товаров');
      showToast('Ошибка загрузки товаров', 'error');
    } finally {
      productStore.setLoading(false);
    }
  }
};


const handleProductUpdate = (payload: any): void => {
  
  productStore.updateProductFromWS(payload);
  
  
  const updatedProduct = productStore.products.find(p => p.id === payload.id);
  
  if (updatedProduct) {
    showToast(`Цена на ${updatedProduct.name} обновлена`, 'info');
  }
};

onMounted(async () => {
  productStore.setLoading(true);
  
  try {
    
    const response = await ProductApiService.getProducts(productStore.currentFilters);
    
    
    productStore.setProducts(response.items, {
      total: response.total,
      page: response.page,
      limit: response.limit
    });
    productStore.setError(null);
  } catch (error: any) {
    productStore.setError(error.message || 'Ошибка загрузки товаров');
    showToast('Ошибка загрузки товаров', 'error');
  } finally {
    productStore.setLoading(false);
  }
  
  
  try {
    const cartResponse = await CartApiService.getCart();
    
    cartStore.setCart(cartResponse);
  } catch (error: any) {
    console.error('Ошибка загрузки корзины:', error.message);
  }
  
  
  window.addEventListener('product.updated', (e: Event) => {
    const customEvent = e as CustomEvent;
    handleProductUpdate(customEvent.detail);
  });
  
  
  window.addEventListener('cart.synced', (e: Event) => {
    const customEvent = e as CustomEvent;
    handleCartUpdate(customEvent.detail);
  });
});

onUnmounted(() => {
  
  window.removeEventListener('product.updated', (e: Event) => {
    const customEvent = e as CustomEvent;
    handleProductUpdate(customEvent.detail);
  });
  window.removeEventListener('cart.synced', (e: Event) => {
    const customEvent = e as CustomEvent;
    handleCartUpdate(customEvent.detail);
  });
});


const handleCartUpdate = (updatedCart: any) => {
  
  cartStore.setCart(updatedCart);
};
</script>