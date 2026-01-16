<template>
  <header class="bg-white shadow">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16">
        <div class="flex">
          <div class="flex-shrink-0 flex items-center">
            <span class="text-xl font-bold text-indigo-600">Магазин ножей</span>
          </div>
          <nav class="m-6 flex space-x-8">
            <router-link 
              v-for="item in navigation" 
              :key="item.name"
              :to="item.href"
              :class="[
                $route.path === item.href ? 'border-indigo-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'
              ]"
            >
              {{ item.name }}
            </router-link>
          </nav>
        </div>
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <router-link to="/cart" class="relative inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Корзина
              <span v-if="cartStore.itemCount" class="ml-2 bg-indigo-100 text-indigo-800 text-xs font-semibold px-2 py-0.5 rounded-full">
                {{ cartStore.itemCount }}
              </span>
            </router-link>
          </div>
          <div v-if="authStore.isAuthenticated" class="ml-4 relative flex items-center">
            <div class="flex items-center">
              <img 
                class="h-8 w-8 rounded-full" 
                :src="authStore.user?.avatar || '/avatars/default.png'" 
                alt="Avatar"
              />
              <span class="ml-2 text-sm font-medium text-gray-500">{{ authStore.user?.nickname }}</span>
              <button 
                @click="handleLogout"
                class="ml-4 inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore, useCartStore } from '@/stores';


const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();

const navigation = computed(() => {
  if (authStore.isAuthenticated) {
    return [
      { name: 'Каталог', href: '/catalog' },
      { name: 'Корзина', href: '/cart' }
    ];
  }
  return [
    { name: 'Вход', href: '/login' }
  ];
});

const handleLogout = async (): Promise<void> => {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST'
    });
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    authStore.logout();
    router.push('/login');
  }
};
</script>