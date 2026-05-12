<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  value: number
  decimals?: number
  duration?: number
  prefix?: string
  suffix?: string
}>()

const displayValue = ref(props.value)
let animationFrame: number | null = null

watch(() => props.value, (newVal, oldVal) => {
  if (animationFrame) cancelAnimationFrame(animationFrame)
  
  const startTime = performance.now()
  const dur = props.duration ?? 600
  const startVal = oldVal ?? 0
  
  function animate(currentTime: number) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / dur, 1)
    
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3)
    displayValue.value = startVal + (newVal - startVal) * eased
    
    if (progress < 1) {
      animationFrame = requestAnimationFrame(animate)
    } else {
      displayValue.value = newVal
    }
  }
  
  animationFrame = requestAnimationFrame(animate)
}, { immediate: false })

const formatted = computed(() => {
  const dec = props.decimals ?? 1
  return displayValue.value.toFixed(dec)
})
</script>

<template>
  <span class="tabular-nums">
    <span v-if="prefix">{{ prefix }}</span>
    <span>{{ formatted }}</span>
    <span v-if="suffix">{{ suffix }}</span>
  </span>
</template>
