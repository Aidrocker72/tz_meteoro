<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">Корзина</h1>

    <!-- Состояние загрузки -->
    <div v-if="cartStore.loading" class="flex justify-center my-12">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
    </div>

    <!-- Ошибка -->
    <div v-else-if="cartStore.error" class="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm text-red-700">
            {{ cartStore.error }}
          </p>
        </div>
      </div>
    </div>

    <!-- Пустая корзина -->
    <div v-else-if="!cartStore.items || cartStore.items.length === 0" class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">Корзина пуста</h3>
      <p class="mt-1 text-sm text-gray-500">Добавьте товары в корзину, чтобы продолжить.</p>
      <div class="mt-6">
        <router-link
          to="/catalog"
          class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Перейти к каталогу
        </router-link>
      </div>
    </div>

    <!-- Корзина с товарами -->
    <div v-else class="bg-white shadow overflow-hidden sm:rounded-lg">
      <div class="divide-y divide-gray-200">
        <!-- Список товаров -->
        <div class="py-6 px-4 sm:p-6 sm:pb-2">
          <div v-for="cartItem in cartStore.items" :key="cartItem.productId" class="border-b border-gray-200 last:border-0">
            <CartItem :item="cartItem" />
          </div>
        </div>

        <!-- Итоговая сумма -->
        <div class="bg-gray-50 px-4 py-6 sm:px-6">
          <div class="flex justify-between text-base font-medium text-gray-900">
            <p>Итого</p>
            <p>{{ subtotal !== null ? `$${subtotal.toFixed(2)}` : '$0.00' }}</p>
          </div>
          <p class="mt-0.5 text-sm text-gray-500">Налоги и доставка рассчитываются при оформлении заказа.</p>
          <div class="mt-6">
            <router-link
              to="/checkout"
              class="flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Оформить заказ
            </router-link>
          </div>
          <div class="mt-4 flex justify-center">
            <router-link
              to="/catalog"
              class="text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              &larr; Продолжить покупки
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, onActivated, ref } from 'vue';
import { useCartStore } from '../stores';
import { useToast } from '../composables/useToast';
import { CartApiService } from '../services/cartApi';
import CartItem from '../components/CartItem.vue';
import type { CartItem as CartItemType } from '@/types';

const cartStore = useCartStore();

const loading = ref(false);
const { showToast } = useToast();


const subtotal = computed<number>(() => {
  if (!cartStore.items || !Array.isArray(cartStore.items)) {
    return 0;
  }
  return cartStore.items.reduce((sum, item: CartItemType) => sum + (item.price * item.quantity || 0), 0);
});


const handleCartSync = (updatedCart: any) => {
  
  cartStore.setCart(updatedCart.items || updatedCart);
  
  
  showToast('Корзина обновлена', 'info');
};

onMounted(() => {
  
  window.addEventListener('cart.synced', (e: Event) => {
    const customEvent = e as CustomEvent;
    handleCartSync(customEvent.detail);
  });
});

onUnmounted(() => {
  
  window.removeEventListener('cart.synced', (e: Event) => {
    const customEvent = e as CustomEvent;
    handleCartSync(customEvent.detail);
  });
});
</script>