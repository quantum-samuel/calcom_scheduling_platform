import { ref, computed } from 'vue'

// Theme configuration
const themes = {
  light: {
    name: 'light',
    colors: {
      // Backgrounds
      background: '#f8fafc',
      surface: '#ffffff',
      card: '#ffffff',
      
      // Text
      textPrimary: '#0f172a',
      textSecondary: '#334155',
      textTertiary: '#64748b',
      textInverse: '#ffffff',
      
      // Borders
      border: '#e2e8f0',
      borderStrong: '#cbd5e1',
      
      // Primary
      primary: '#3b82f6',
      primaryHover: '#2563eb',
      primaryActive: '#1d4ed8',
      
      // Secondary
      secondary: '#1e293b',
      secondaryHover: '#0f172a',
      secondaryActive: '#0b1220',
      
      // Accent
      accent: '#0ea5e9',
      accentHover: '#0284c7',
      
      // Status
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
      
      // Shadows
      shadowLight: 'rgba(0, 0, 0, 0.05)',
      shadowMedium: 'rgba(0, 0, 0, 0.1)',
      shadowHeavy: 'rgba(0, 0, 0, 0.15)',
      
      // Overlay
      overlay: 'rgba(0, 0, 0, 0.5)'
    }
  },
  dark: {
    name: 'dark',
    colors: {
      // Backgrounds
      background: '#0f172a',
      surface: '#111827',
      card: '#1f2937',
      
      // Text
      textPrimary: '#f9fafb',
      textSecondary: '#e5e7eb',
      textTertiary: '#9ca3af',
      textInverse: '#0f172a',
      
      // Borders
      border: '#374151',
      borderStrong: '#4b5563',
      
      // Primary
      primary: '#60a5fa',
      primaryHover: '#93c5fd',
      primaryActive: '#3b82f6',
      
      // Secondary
      secondary: '#9ca3af',
      secondaryHover: '#d1d5db',
      secondaryActive: '#f3f4f6',
      
      // Accent
      accent: '#7dd3fc',
      accentHover: '#b3e5fc',
      
      // Status
      success: '#34d399',
      warning: '#fbbf24',
      error: '#f87171',
      info: '#60a5fa',
      
      // Shadows
      shadowLight: 'rgba(0, 0, 0, 0.3)',
      shadowMedium: 'rgba(0, 0, 0, 0.4)',
      shadowHeavy: 'rgba(0, 0, 0, 0.5)',
      
      // Overlay
      overlay: 'rgba(0, 0, 0, 0.7)'
    }
  }
}

export function useTheme() {
  const currentTheme = ref('light')
  
  // Load theme from localStorage on initialization
  const savedTheme = localStorage.getItem('app-theme')
  if (savedTheme && themes[savedTheme]) {
    currentTheme.value = savedTheme
  }
  
  const theme = computed(() => themes[currentTheme.value])
  
  const setTheme = (themeName) => {
    if (themes[themeName]) {
      currentTheme.value = themeName
      localStorage.setItem('app-theme', themeName)
      
      // Apply CSS variables to document root
      const root = document.documentElement
      const colors = themes[themeName].colors
      
      Object.entries(colors).forEach(([key, value]) => {
        root.style.setProperty(`--color-${key}`, value)
      })
    }
  }
  
  const toggleTheme = () => {
    const newTheme = currentTheme.value === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
  }
  
  const isDark = computed(() => currentTheme.value === 'dark')
  const isLight = computed(() => currentTheme.value === 'light')
  
  // Initialize CSS variables
  setTheme(currentTheme.value)
  
  return {
    currentTheme,
    theme,
    setTheme,
    toggleTheme,
    isDark,
    isLight
  }
}