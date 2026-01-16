<template>
  <div class="group relative bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300">
    <!-- Изображение товара -->
    <div class="aspect-square w-full bg-gray-200 overflow-hidden">
      <img 
        :src="product.image || '/images/placeholder-knife.png'" 
        :alt="product.name"
        class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
      />
    </div>
    
    <!-- Информация о товаре -->
    <div class="p-4">
      <!-- Название и редкость -->
      <div class="flex justify-between items-start">
        <h3 class="text-sm text-gray-700 font-medium">
          <router-link :to="{ name: 'ProductDetail', params: { id: product.id } }">
            {{ product.name }}
          </router-link>
        </h3>
        <span 
          :class="getRarityClass(product.rarity)"
          class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
        >
          {{ product.rarity }}
        </span>
      </div>
      
      <!-- Теги -->
      <div class="mt-2 flex flex-wrap gap-1">
        <span 
          v-for="tag in product.tags" 
          :key="tag"
          class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
        >
          {{ tag }}
        </span>
      </div>
      
      <!-- Цена и наличие -->
      <div class="mt-3 flex items-center justify-between">
        <p class="text-sm font-medium text-gray-900">${{ product.price ? product.price.toFixed(2) : '0.00' }}</p>
        <p 
          :class="product.inStock ? 'text-green-600' : 'text-red-600'"
          class="text-xs font-medium"
        >
          {{ product.inStock ? 'В наличии' : 'Нет в наличии' }}
        </p>
      </div>
      
      <!-- Кнопка "В корзину" -->
      <div class="mt-4">
        <button
          @click="addToCart"
          :disabled="!product.inStock || loading"
          :class="{
            'bg-indigo-600 hover:bg-indigo-700': product.inStock && !isInCart,
            'bg-green-600': isInCart,
            'bg-gray-400 cursor-not-allowed': !product.inStock,
            'opacity-75': loading
          }"
          class="w-full flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
        >
          <span v-if="loading">Добавление...</span>
          <span v-else-if="!product.inStock">Нет в наличии</span>
          <span v-else-if="isInCart">✓ В корзине</span>
          <span v-else>В корзину</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';
import { useCartStore, useProductStore } from '@/stores';
import { CartApiService } from '@/services/cartApi';
import { useToast } from '@/composables/useToast';

interface Product {
  id: string;
  name: string;
  price: number;
  rarity: string;
  inStock: boolean;
  tags: string[];
  image?: string;
  updatedAt: string;
}

const props = defineProps<{
  product: Product;
}>();

const cartStore = useCartStore();
const productStore = useProductStore();
const loading = ref(false);
const { showToast } = useToast();

const getRarityClass = (rarity: string) => {
  const classes: Record<string, string> = {
    'consumer': 'bg-blue-100 text-blue-800',
    'industrial': 'bg-green-100 text-green-800',
    'mil-spec': 'bg-yellow-100 text-yellow-800',
    'restricted': 'bg-orange-100 text-orange-800',
    'classified': 'bg-red-100 text-red-800',
    'covert': 'bg-purple-100 text-purple-800'
  };
  return classes[rarity] || 'bg-gray-100 text-gray-800';
};


const isInCart = computed(() => {
  if (!cartStore.items || !Array.isArray(cartStore.items)) {
    return false;
  }
  return cartStore.items.some(item => item.productId === props.product.id);
});

const addToCart = async () => {
  if (!props.product.inStock) return;
  
  loading.value = true;
  
  try {
    
    const response = await CartApiService.addToCart(props.product.id, 1);
    
    
    cartStore.setCart(response);
    
    
    showToast('Товар добавлен в корзину', 'success');
  } catch (error: any) {
    showToast(error.message || 'Ошибка при добавлении в корзину', 'error');
  } finally {
    loading.value = false;
  }
};


const handleProductUpdate = (payload: any): void => {
  
  const { id, changes } = payload;
  
  if (id === props.product.id) {
    
    productStore.updateProductFromWS(payload);
    
    
    const updatedProduct = { ...props.product, ...changes };
    showToast(`Цена на ${updatedProduct.name} изменилась`, 'info');
  }
};


const handleProductUpdateWrapper = (e: Event) => {
  const customEvent = e as CustomEvent;
  handleProductUpdate(customEvent.detail);
};


window.addEventListener('product.updated', handleProductUpdateWrapper);


onUnmounted(() => {
  window.removeEventListener('product.updated', handleProductUpdateWrapper);
});
</script>