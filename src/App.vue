<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { provideRealtimeStream } from '@/composables/useRealtimeStream'

const stream = provideRealtimeStream()

onMounted(() => stream.start())
onUnmounted(() => stream.stop())
</script>

<template>
  <RouterView v-slot="{ Component }">
    <Transition name="fade" mode="out-in">
      <component :is="Component" />
    </Transition>
  </RouterView>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
