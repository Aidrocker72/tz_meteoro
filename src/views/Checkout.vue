<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">Оформление заказа</h1>

    <!-- Состояние загрузки -->
    <div v-if="loading" class="flex justify-center my-12">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
    </div>

    <!-- Успешное оформление заказа -->
    <div v-else-if="orderSuccess" class="bg-green-50 border border-green-200 rounded-md p-6 mb-6">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-green-800">Заказ оформлен!</h3>
          <div class="mt-2 text-sm text-green-700">
            <p>Заказ <strong>№{{ orderId }}</strong> успешно оформлен.</p>
            <p class="mt-2">Спасибо за покупку!</p>
          </div>
          <div class="mt-4">
            <router-link
              to="/catalog"
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Продолжить покупки
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Форма оформления заказа -->
    <div v-else class="bg-white shadow overflow-hidden sm:rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <form @submit.prevent="handleSubmit">
          <div class="grid grid-cols-6 gap-6">
            <!-- Имя -->
            <div class="col-span-6 sm:col-span-3">
              <label for="name" class="block text-sm font-medium text-gray-700">Имя *</label>
              <input
                type="text"
                id="name"
                v-model="form.name"
                required
                :disabled="loading"
                class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>

            <!-- Email -->
            <div class="col-span-6 sm:col-span-3">
              <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                id="email"
                v-model="form.email"
                :disabled="loading"
                class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>

            <!-- Телефон -->
            <div class="col-span-6 sm:col-span-3">
              <label for="phone" class="block text-sm font-medium text-gray-700">Телефон</label>
              <input
                type="tel"
                id="phone"
                v-model="form.phone"
                :disabled="loading"
                class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>

            <!-- Комментарий -->
            <div class="col-span-6">
              <label for="comment" class="block text-sm font-medium text-gray-700">Комментарий к заказу</label>
              <textarea
                id="comment"
                rows="3"
                v-model="form.comment"
                :disabled="loading"
                class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              ></textarea>
            </div>

            <!-- Итоговая сумма -->
            <div class="col-span-6 bg-gray-50 p-4 rounded-md">
              <div class="flex justify-between text-base font-medium text-gray-900">
                <p>Итого</p>
                <p>${{ subtotal.toFixed(2) }}</p>
              </div>
              <p class="mt-0.5 text-sm text-gray-500">Налоги и доставка рассчитываются при оформлении заказа.</p>
            </div>
          </div>

          <div class="mt-6 flex items-center justify-between">
            <router-link
              to="/cart"
              class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              &larr; Назад в корзину
            </router-link>
            <button
              type="submit"
              :disabled="loading"
              class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <span v-if="loading">Обработка заказа...</span>
              <span v-else>Подтвердить заказ</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Ошибка -->
    <div v-if="error" class="mt-6 bg-red-50 border-l-4 border-red-400 p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm text-red-700">
            {{ error }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '../stores';
import { useToast } from '../composables/useToast';
import type { CustomerInfo } from '@/types';

const router = useRouter();
const cartStore = useCartStore();
const { showToast } = useToast();

const form = ref({
  name: '',
  email: '',
  phone: '',
  comment: ''
});

const loading = ref(false);
const error = ref('');
const orderSuccess = ref(false);
const orderId = ref('');


const subtotal = computed<number>(() => {
  if (!cartStore.items || !Array.isArray(cartStore.items)) return 0;
  return cartStore.items.reduce((sum: number, item: any) => sum + (item.price * item.quantity || 0), 0);
});

const handleSubmit = async (): Promise<void> => {
  loading.value = true;
  error.value = '';
  
  try {
    const customerInfo: CustomerInfo = {
      name: form.value.name,
      email: form.value.email,
      phone: form.value.phone,
      comment: form.value.comment
    };
    
    const result = await cartStore.checkout(customerInfo);
    
    if (result.success) {
      orderId.value = result.orderId;
      orderSuccess.value = true;
      showToast(`Заказ №${result.orderId} оформлен`, 'success');
    } else {
      error.value = result.error || 'Ошибка при оформлении заказа';
      showToast(result.error || 'Ошибка при оформлении заказа', 'error');
    }
  } catch (err: any) {
    error.value = err.message || 'Произошла ошибка при оформлении заказа';
    showToast(err.message || 'Произошла ошибка', 'error');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  
  if (cartStore.items.length === 0) {
    router.push('/cart');
    showToast('Корзина пуста', 'warning');
  }
});
</script>