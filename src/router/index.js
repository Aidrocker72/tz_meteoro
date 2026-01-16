import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores';
import Login from '@/components/Login.vue';
import Catalog from '@/views/Catalog.vue';
import Cart from '@/views/Cart.vue';

const ProductDetail = () => import('../views/ProductDetail.vue');
const Checkout = () => import('../views/Checkout.vue');

const routes = [
  {
    path: '/',
    redirect: '/catalog'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresGuest: true }
  },
  {
    path: '/catalog',
    name: 'Catalog',
    component: Catalog,
    meta: { requiresAuth: true }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: ProductDetail,
    meta: { requiresAuth: true },
    props: true
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart,
    meta: { requiresAuth: true }
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: Checkout,
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});


router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login');
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/catalog');
  } else {
    next();
  }
});

export default router;