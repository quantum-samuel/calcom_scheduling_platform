<template>
  <header class="app-header">
    <div class="header-content">
      <div class="brand-section">
        <div class="logo">{{ brandText }}</div>
        <div class="brand-info">
          <h1 class="brand-title">{{ title }}</h1>
          <p class="brand-subtitle">{{ subtitle }}</p>
        </div>
      </div>
      
      <div class="header-actions">
        <div class="user-info">
          <span class="welcome-text">Welcome, {{ username || 'User' }}</span>
        </div>
        
        <div class="theme-controls">
          <button 
            class="theme-toggle-btn"
            @click="toggleTheme"
            :aria-label="`Switch to ${isDark ? 'light' : 'dark'} theme`"
            title="Toggle theme"
          >
            <svg v-if="isDark" class="theme-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
            <svg v-else class="theme-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          </button>
        </div>
        
        <button @click="logout" class="logout-btn">Logout</button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTheme } from '../composables/useTheme'

const router = useRouter()
const { toggleTheme, isDark } = useTheme()

const props = defineProps({
  title: {
    type: String,
    default: 'Application'
  },
  subtitle: {
    type: String,
    default: 'Subtitle'
  },
  username: {
    type: String,
    default: ''
  },
  brandText: {
    type: String,
    default: 'CAL'
  }
})

const logout = () => {
  localStorage.removeItem('auth_timestamp')
  localStorage.removeItem('username')
  router.push('/')
}
</script>

<style scoped>
.app-header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: 0 4px 6px -1px var(--color-shadowLight), 0 2px 4px -1px var(--color-shadowLight);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand-section {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.logo {
  width: 65px;
  height: 60px;
  background: var(--color-secondary);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-textInverse);
  font-weight: 700;
  font-size: 1.25rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  box-shadow: 0 4px 6px var(--color-shadowLight);
}

.brand-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.brand-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-textPrimary);
  letter-spacing: 0.01em;
}

.brand-subtitle {
  margin: 0;
  color: var(--color-textTertiary);
  font-size: 0.875rem;
  line-height: 1.5;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.welcome-text {
  font-weight: 500;
  color: var(--color-textSecondary);
  font-size: 0.875rem;
}

.theme-controls {
  display: flex;
  align-items: center;
}

.theme-toggle-btn {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  display: flex;
  align-items: center;
  justify-content: center;
}

.theme-toggle-btn:hover {
  border-color: var(--color-borderStrong);
  background: var(--color-surface);
  transform: translateY(-1px);
  box-shadow: 0 4px 6px var(--color-shadowLight);
}

.theme-toggle-btn:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.theme-icon {
  color: var(--color-textSecondary);
  transition: color 0.2s ease;
}

.theme-toggle-btn:hover .theme-icon {
  color: var(--color-textPrimary);
}

.logout-btn {
  padding: 0.625rem 1rem;
  background: var(--color-error);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.logout-btn:hover {
  background: #dc2626;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
}

.logout-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.15);
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;
  }
  
  .brand-section {
    gap: 1rem;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
    align-items: center;
  }
  
  .user-info {
    align-items: flex-start;
  }
  
  .theme-controls {
    order: 3;
    margin-left: auto;
  }
}
</style>