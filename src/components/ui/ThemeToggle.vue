<script setup lang="ts">
import { useThemeStore } from '@/stores/theme.store'
import { Sun, Moon } from 'lucide-vue-next'

const themeStore = useThemeStore()
</script>

<template>
  <button
    id="theme-toggle"
    @click="themeStore.toggleTheme()"
    class="relative p-2 rounded-lg transition-all duration-200 hover:bg-surface-700/50 dark:hover:bg-surface-700/50 text-surface-400 hover:text-surface-200"
    :aria-label="themeStore.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
  >
    <Transition name="theme-icon" mode="out-in">
      <Sun v-if="themeStore.theme === 'dark'" :size="18" key="sun" />
      <Moon v-else :size="18" key="moon" />
    </Transition>
  </button>
</template>

<style scoped>
.theme-icon-enter-active,
.theme-icon-leave-active {
  transition: all 0.2s ease;
}
.theme-icon-enter-from {
  opacity: 0;
  transform: rotate(-90deg) scale(0.8);
}
.theme-icon-leave-to {
  opacity: 0;
  transform: rotate(90deg) scale(0.8);
}
</style>
