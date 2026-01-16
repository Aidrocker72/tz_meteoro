<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Состояние загрузки -->
    <div v-if="loading" class="flex justify-center my-12">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
    </div>

    <!-- Ошибка -->
    <div v-else-if="error" class="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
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

    <!-- Страница товара -->
    <div v-else-if="product" class="lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-start">
      <!-- Изображение товара -->
      <div class="flex flex-col-reverse">
        <div class="w-full max-w-2xl mx-auto sm:block lg:max-w-none">
          <div class="aspect-w-1 aspect-h-1 rounded-lg bg-gray-100">
            <img 
              :src="product.image || '/images/placeholder-knife.png'" 
              :alt="product.name"
              class="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </div>

      <!-- Информация о товаре -->
      <div class="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
        <h1 class="text-3xl font-bold tracking-tight text-gray-900">{{ product.name }}</h1>

        <div class="mt-3">
          <h2 class="sr-only">Информация о товаре</h2>
          <p class="text-3xl text-gray-900">${{ product.price.toFixed(2) }}</p>
        </div>

        <!-- Редкость -->
        <div class="mt-3">
          <span 
            :class="getRarityClass(product.rarity)"
            class="inline-flex items-center px-3 py-0.5 rounded-full text-base font-medium"
          >
            {{ product.rarity }}
          </span>
        </div>

        <!-- Наличие -->
        <div class="mt-6">
          <h3 class="sr-only">Описание</h3>
          <p class="text-base text-gray-700">
            <span :class="product.inStock ? 'text-green-600' : 'text-red-600'">
              {{ product.inStock ? 'В наличии' : 'Нет в наличии' }}
            </span>
          </p>
        </div>

        <!-- Теги -->
        <div class="mt-6">
          <h3 class="text-sm font-medium text-gray-900">Теги</h3>
          <div class="mt-2 flex flex-wrap gap-2">
            <span 
              v-for="tag in product.tags" 
              :key="tag"
              class="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-gray-100 text-gray-800"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <!-- Блок "Живые обновления" -->
        <div v-if="lastUpdated" class="mt-8 bg-blue-50 border border-blue-200 rounded-md p-4">
          <h3 class="text-sm font-medium text-blue-800">Живые обновления</h3>
          <p class="mt-1 text-sm text-blue-700">
            Информация обновлена: {{ formatDate(lastUpdated) }}
          </p>
          <p class="mt-1 text-sm text-blue-700">
            Цена: ${{ product.price.toFixed(2) }}
            <span v-if="previousPrice && previousPrice !== product.price" class="ml-2 text-xs bg-yellow-100 text-yellow-800 px-1 rounded">
              {{ product.price > previousPrice ? '↑' : '↓' }} Изменено
            </span>
          </p>
          <p class="mt-1 text-sm text-blue-700">
            Наличие: 
            <span :class="product.inStock ? 'text-green-600' : 'text-red-600'">
              {{ product.inStock ? 'В наличии' : 'Нет в наличии' }}
            </span>
          </p>
        </div>

        <!-- Кнопка "Добавить в корзину" -->
        <div class="mt-10">
          <button
            @click="addToCart"
            :disabled="!product.inStock || loadingAddToCart"
            :class="{
              'bg-indigo-600 hover:bg-indigo-700': product.inStock,
              'bg-gray-400 cursor-not-allowed': !product.inStock,
              'opacity-75': loadingAddToCart
            }"
            class="w-full flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            <span v-if="loadingAddToCart">Добавление...</span>
            <span v-else-if="!product.inStock">Нет в наличии</span>
            <span v-else>Добавить в корзину</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Кнопка "Назад" -->
    <div class="mt-8">
      <button
        @click="$router.go(-1)"
        class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        &larr; Назад к каталогу
      </button>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useCartStore } from '../stores';
import { useToast } from '../composables/useToast';

export default {
  name: 'ProductDetail',
  setup() {
    const route = useRoute();
    const cartStore = useCartStore();
    const { showToast } = useToast();
    
    const product = ref(null);
    const loading = ref(true);
    const error = ref('');
    const loadingAddToCart = ref(false);
    
    
    const lastUpdated = ref(null);
    const previousPrice = ref(null);
    
    const getRarityClass = (rarity) => {
      const classes = {
        'consumer': 'bg-blue-100 text-blue-800',
        'industrial': 'bg-green-100 text-green-800',
        'mil-spec': 'bg-yellow-100 text-yellow-800',
        'restricted': 'bg-orange-100 text-orange-800',
        'classified': 'bg-red-100 text-red-800',
        'covert': 'bg-purple-100 text-purple-800'
      };
      return classes[rarity] || 'bg-gray-100 text-gray-800';
    };
    
    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleString('ru-RU');
    };
    
    const fetchProduct = async () => {
      loading.value = true;
      error.value = '';
      
      try {
        const response = await fetch(`/api/products/${route.params.id}`);
        if (response.ok) {
          const data = await response.json();
          product.value = data;
          previousPrice.value = data.price; 
        } else {
          const errorData = await response.json();
          error.value = errorData.error || 'Не удалось загрузить товар';
        }
      } catch (err) {
        error.value = err.message || 'Произошла ошибка при загрузке товара';
      } finally {
        loading.value = false;
      }
    };
    
    const addToCart = async () => {
      if (!product.value || !product.value.inStock) return;
      
      loadingAddToCart.value = true;
      
      try {
        const result = await cartStore.addToCart(product.value.id, 1);
        
        if (result.success) {
          showToast('Товар добавлен в корзину', 'success');
        } else {
          showToast(result.error || 'Ошибка при добавлении в корзину', 'error');
        }
      } catch (error) {
        showToast(error.message || 'Произошла ошибка', 'error');
      } finally {
        loadingAddToCart.value = false;
      }
    };
    
    
    const handleProductUpdate = (updatedProduct) => {
      if (updatedProduct.id === route.params.id && product.value) {
        
        previousPrice.value = product.value.price;
        
        
        product.value = { ...product.value, ...updatedProduct };
        lastUpdated.value = new Date().toISOString();
        
        
        if (updatedProduct.price !== product.value.price) {
          showToast(`Цена обновлена: $${updatedProduct.price.toFixed(2)}`, 'info');
        }
        if (updatedProduct.inStock !== product.value.inStock) {
          const stockStatus = updatedProduct.inStock ? 'теперь в наличии' : 'больше не доступен';
          showToast(`Статус товара изменился: ${stockStatus}`, updatedProduct.inStock ? 'success' : 'warning');
        }
      }
    };
    
    onMounted(async () => {
      await fetchProduct();
      
      
      window.addEventListener('product.updated', (e) => {
        handleProductUpdate(e.detail);
      });
    });
    
    onUnmounted(() => {
      
      window.removeEventListener('product.updated', () => {});
    });
    
    return {
      product,
      loading,
      error,
      loadingAddToCart,
      lastUpdated,
      previousPrice,
      getRarityClass,
      formatDate,
      addToCart
    };
  }
};
</script>