import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter } from 'vue-router'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import './style.css'
import App from './App.vue'
import router from './router'
import { initToasts } from '@/composables/useToast';

async function startApp() {
  
  if (process.env.NODE_ENV === 'development') {
    const { worker } = await import('./mocks/browser')
    await worker.start({
      quiet: true,
      suppressConsoleWarnings: true
    })
  }

  const app = createApp(App)
  const pinia = createPinia()

  
  pinia.use(piniaPluginPersistedstate)

  app.use(pinia)
  app.use(router)
  app.mount('#app')

  
  initToasts()
}

startApp()
