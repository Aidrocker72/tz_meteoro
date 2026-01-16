<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Вход в магазин ножей
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Введите свои данные для входа
        </p>
      </div>
      <form class="mt-8 space-y-6" @submit.prevent="handleLogin">
        <input type="hidden" name="remember" value="true" />
        <div class="rounded-md shadow-sm -space-y-px">
          <div>
            <label for="nickname" class="sr-only">Никнейм</label>
            <input
              id="nickname"
              v-model="nickname"
              name="nickname"
              type="text"
              required
              class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
              placeholder="Никнейм"
            />
          </div>
        </div>


        <div>
          <button
            type="submit"
            :disabled="loading"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            <span class="absolute left-0 inset-y-0 flex items-center pl-3">
              <!-- Heroicon name: solid/lock-closed -->
              <svg class="h-5 w-5 text-indigo-500 group-hover:text-indigo-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
              </svg>
            </span>
            {{ loading ? 'Вход...' : 'Войти' }}
          </button>
        </div>
      </form>
      
      <div v-if="error" class="alert alert-error mt-4 p-4 bg-red-100 text-red-700 rounded-md">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores';

export default {
  name: 'Login',
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();
    
    const nickname = ref('');
    const loading = ref(false);
    const error = ref('');
    
    const handleLogin = async () => {
      loading.value = true;
      error.value = '';
      
      try {
        
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            provider: 'mock',
            nickname: nickname.value,
            avatar: `/avatars/${nickname.value}.png`
          })
        });
        
        const data = await response.json();
        
        if (response.ok) {
          
          authStore.login(data);
          
          
          router.push('/catalog');
        } else {
          error.value = data.error || 'Ошибка входа';
        }
      } catch (err) {
        error.value = err.message || 'Произошла ошибка';
      } finally {
        loading.value = false;
      }
    };
    
    return {
      nickname,
      loading,
      error,
      handleLogin
    };
  }
};
</script>