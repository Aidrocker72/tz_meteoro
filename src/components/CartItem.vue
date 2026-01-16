<template>
  <div class="py-6 flex items-center border-b border-gray-200">
    <!-- Изображение товара -->
    <div class="flex-shrink-0 w-24 h-24 rounded-md overflow-hidden">
      <img 
        :src="item.image || '/images/placeholder-knife.png'" 
        :alt="item.name"
        class="w-full h-full object-cover object-center"
      />
    </div>

    <!-- Информация о товаре -->
    <div class="ml-4 flex-1">
      <div class="flex justify-between">
        <div class="text-base font-medium text-gray-900">
          {{ item.name }}
        </div>
        <p class="ml-4 text-base font-medium text-gray-900">
          ${{ (item.price * item.quantity || 0).toFixed(2) }}
        </p>
      </div>
      <div class="flex justify-between mt-1">
        <p class="text-sm text-gray-500">
          ${{ item.price ? item.price.toFixed(2) : '0.00' }} за штуку
        </p>
        <button 
          @click="removeFromCart"
          type="button"
          class="text-sm font-medium text-red-600 hover:text-red-500"
        >
          Удалить
        </button>
      </div>
    </div>

    <!-- Количество -->
    <div class="ml-4">
      <label for="quantity" class="sr-only">Количество</label>
      <select
        :value="item.quantity"
        @change="updateQuantity"
        :disabled="loading"
        class="max-w-full rounded-md border border-gray-300 py-1.5 text-left text-base font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
      >
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="3">3</option>
        <option value="4">4</option>
        <option value="5">5</option>
        <option value="6">6</option>
        <option value="7">7</option>
        <option value="8">8</option>
        <option value="9">9</option>
        <option value="10">10</option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useCartStore } from '../stores';
import { CartApiService } from '../services/cartApi';
import { useToast } from '../composables/useToast';
import type { CartItem as CartItemType } from '@/types';

interface Props {
  item: CartItemType;
}

const props = defineProps<Props>();

const cartStore = useCartStore();
const loading = ref(false);
const { showToast } = useToast();

const updateQuantity = async (event: Event) => {
  const target = event.target as HTMLSelectElement;
  const newQuantity = parseInt(target.value);
  loading.value = true;
  
  try {
    const response = await CartApiService.updateCartItem(props.item.productId, newQuantity);
    
    
    cartStore.setCart(response);
  } catch (error: any) {
    
    target.value = props.item.quantity.toString();
    showToast(error.message || 'Произошла ошибка', 'error');
  } finally {
    loading.value = false;
  }
};

const removeFromCart = async () => {
  loading.value = true;
  
  try {
    const response = await CartApiService.removeFromCart(props.item.productId);
    
    
    cartStore.setCart(response);
  } catch (error: any) {
    showToast(error.message || 'Произошла ошибка', 'error');
  } finally {
    loading.value = false;
  }
};


const handleProductUpdate = (updatedProduct: any) => {
  if (updatedProduct.id === props.item.productId) {
    
    if (updatedProduct.changes && updatedProduct.changes.price !== undefined && updatedProduct.changes.price !== props.item.price) {
      showToast(`Цена на ${props.item.name} изменилась`, 'info');
    }
    if (updatedProduct.changes && updatedProduct.changes.inStock !== undefined && updatedProduct.changes.inStock !== props.item.inStock) {
      const stockStatus = updatedProduct.changes.inStock ? 'теперь в наличии' : 'больше не доступен';
      showToast(`Статус товара "${props.item.name}" изменился: ${stockStatus}`, updatedProduct.changes.inStock ? 'success' : 'warning');
    }
  }
};

onMounted(() => {
  
  window.addEventListener('product.updated', (e: Event) => {
    const customEvent = e as CustomEvent;
    handleProductUpdate(customEvent.detail);
  });
});

onUnmounted(() => {
  
  window.removeEventListener('product.updated', (e: Event) => {
    const customEvent = e as CustomEvent;
    handleProductUpdate(customEvent.detail);
  });
});
</script>