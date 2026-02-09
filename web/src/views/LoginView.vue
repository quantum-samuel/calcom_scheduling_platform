<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <div class="logo">ARCH</div>
        <h1>Secure Booking Access</h1>
        <p class="subtitle">Please log in with your credentials</p>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="Enter your username"
            required
            autocomplete="username"
            autofocus
          />
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <div class="password-input-wrapper">
            <input
              id="password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter your password"
              required
              autocomplete="current-password"
            />
            <button 
              type="button" 
              class="password-toggle-btn"
              @click="togglePasswordVisibility"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              title="Toggle password visibility"
            >
              <svg class="password-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
          </div>
        </div>

        <button type="submit" class="login-btn" :disabled="isLoading">
          <span v-if="isLoading" class="loading-spinner"></span>
          {{ isLoading ? 'Authenticating...' : 'Login' }}
        </button>

        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
      </form>
      
      <div class="login-footer">
        <button class="theme-toggle-btn" @click="toggleTheme" :aria-label="`Switch to ${isDark ? 'light' : 'dark'} theme`">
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
          <span>{{ isDark ? 'Light Mode' : 'Dark Mode' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useTheme } from '../composables/useTheme'

const router = useRouter()
const username = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)

const { toggleTheme, isDark } = useTheme()

const handleSubmit = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await axios.post('http://localhost:8000/api/login', {
      username: username.value.trim(),
      password: password.value
    })

    if (response.data.success) {
      // Store authentication timestamp
      localStorage.setItem('auth_timestamp', Date.now().toString())
      
      // Store username and display name
      localStorage.setItem('username', response.data.username)
      localStorage.setItem('display_name', response.data.display_name)
      
      router.push('/booking')
    }
  } catch (err) {
    errorMessage.value = err.response?.data?.detail || 'Login failed'
  } finally {
    isLoading.value = false
  }
}

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-background);
  padding: 2rem;
  box-sizing: border-box;
}

.login-card {
  background: var(--color-card);
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 
    0 10px 15px -3px var(--color-shadowLight),
    0 4px 6px -2px var(--color-shadowLight);
  width: 100%;
  max-width: 400px;
  text-align: center;
  box-sizing: border-box;
  border: 1px solid var(--color-border);
}

.login-header {
  margin-bottom: 2rem;
}

.logo {
  width: 65px;
  height: 60px;
  background: var(--color-secondary);
  border-radius: 8px;
  margin: 0 auto 1rem;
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

h1 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-textPrimary);
  letter-spacing: 0.01em;
}

.subtitle {
  margin: 0;
  color: var(--color-textTertiary);
  font-size: 0.875rem;
  line-height: 1.5;
}

.form-group {
  margin-bottom: 1.5rem;
  text-align: left;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--color-textSecondary);
  font-size: 0.875rem;
}

.password-input-wrapper {
  position: relative;
}

input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease-in-out;
  background: var(--color-surface);
  box-sizing: border-box;
  color: var(--color-textPrimary);
}

input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

input:hover {
  border-color: var(--color-borderStrong);
}

.password-toggle-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.password-toggle-btn:hover {
  background: var(--color-surface);
}

.password-toggle-btn:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.password-icon {
  color: var(--color-textTertiary);
  transition: color 0.2s ease;
}

.password-toggle-btn:hover .password-icon {
  color: var(--color-textSecondary);
}

.login-btn {
  width: 100%;
  padding: 0.875rem 1rem;
  background: var(--color-secondary);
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

.login-btn:hover:not(:disabled) {
  background: var(--color-secondaryHover);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(30, 41, 59, 0.2);
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(30, 41, 59, 0.15);
}

.login-btn:disabled {
  background: var(--color-textTertiary);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.error {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  border-radius: 8px;
  font-size: 0.875rem;
  text-align: left;
}

.login-footer {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-border);
}

.theme-toggle-btn {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  color: var(--color-textSecondary);
  font-size: 0.875rem;
  font-weight: 500;
  width: 100%;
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
  color: var(--color-textTertiary);
  transition: color 0.2s ease;
}

.theme-toggle-btn:hover .theme-icon {
  color: var(--color-textSecondary);
}

@media (min-width: 768px) {
  .login-card {
    padding: 3rem;
    max-width: 440px;
  }
  
  .login-header {
    margin-bottom: 2.5rem;
  }
}

/* Accessibility improvements */
input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Loading state animation */
.loading-spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
