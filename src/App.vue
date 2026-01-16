<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <Header v-if="showHeader" />
    <main>
      <router-view />
    </main>
  </div>
</template>

<script>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Header from './components/Header.vue';

export default {
  name: 'App',
  components: {
    Header
  },
  setup() {
    const route = useRoute();
    
    const showHeader = computed(() => {
      return route.path !== '/login';
    });
    
    return {
      showHeader
    };
  }
};
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}
</style>
