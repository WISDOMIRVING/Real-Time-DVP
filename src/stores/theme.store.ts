import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Theme } from '@/types'

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<Theme>(getInitialTheme())

  function getInitialTheme(): Theme {
    if (typeof window === 'undefined') return 'dark'
    const stored = localStorage.getItem('pulseops-theme')
    if (stored === 'light' || stored === 'dark') return stored
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }

  function toggleTheme(): void {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    applyTheme()
  }

  function setTheme(newTheme: Theme): void {
    theme.value = newTheme
    applyTheme()
  }

  function applyTheme(): void {
    const root = document.documentElement
    if (theme.value === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('pulseops-theme', theme.value)
  }

  // Apply on init
  applyTheme()

  return {
    theme,
    toggleTheme,
    setTheme,
    applyTheme,
  }
})
