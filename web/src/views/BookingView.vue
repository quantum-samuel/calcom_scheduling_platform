<template>
  <div class="booking-container">
    <AppHeader 
      title="CEO Booking Portal"
      subtitle="Schedule meetings with our executive team"
      :username="username"
      brand-text="ARCH"
    />

    <!-- Refresh Button - Positioned on right side -->
    <div class="refresh-controls">
      <button @click="refreshPage" class="refresh-btn floating" title="Refresh Page">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M23 4v6h-6"></path>
          <path d="M1 20v-6h6"></path>
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
        </svg>
      </button>
    </div>

    <main class="booking-main">
      <div class="booking-content">
        <div class="iframe-wrapper">
          <!-- Container for Cal.com embed -->
          <div id="cal-booking-embed" style="width:100%; height:100%; min-height:700px;"></div>

          <!-- Loading indicator -->
          <div v-if="!embedLoaded" class="loading">
            <div class="loading-spinner"></div>
            <p>Loading booking interface...</p>
          </div>
        </div>
      </div>
    </main>

    <!-- Session timeout warning -->
    <div v-if="showTimeoutWarning" class="timeout-warning">
      <div class="warning-content">
        <div class="warning-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h17a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </div>
        <div class="warning-text">
          <p>Your session will expire in less than 5 minutes.</p>
        </div>
        <button @click="extendSession" class="extend-btn">Stay logged in</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTheme } from '../composables/useTheme'
import AppHeader from '../components/AppHeader.vue'

const router = useRouter()
const username = ref(localStorage.getItem('display_name') || localStorage.getItem('username') || '')
const showTimeoutWarning = ref(false)
const embedLoaded = ref(false)

const { isDark, theme } = useTheme()

let timeoutId = null
let warningTimeoutId = null

onMounted(() => {
  // Official Cal.com self-loading pattern (IIFE)
  ;(function (C, A, L) {
    let p = function (a, ar) {
      a.q.push(ar)
    }
    let d = C.document
    C.Cal = C.Cal || function () {
      let cal = C.Cal
      let ar = arguments
      if (!cal.loaded) {
        cal.ns = {}
        cal.q = cal.q || []
        d.head.appendChild(d.createElement("script")).src = A
        cal.loaded = true
      }
      if (ar[0] === L) {
        const api = function () {
          p(api, arguments)
        }
        const namespace = ar[1]
        api.q = api.q || []
        if (typeof namespace === "string") {
          cal.ns[namespace] = cal.ns[namespace] || api
          p(cal.ns[namespace], ar)
          p(cal, ["initNamespace", namespace])
        } else p(cal, ar)
        return
      }
      p(cal, ar)
    }
  })(window, "https://app.cal.com/embed/embed.js", "init")

  // Give the script a moment to fully initialize Cal
  setTimeout(() => {
    if (!window.Cal) {
      console.error("Cal.com embed failed to initialize - window.Cal is still undefined")
      return
    }

    try {
      // Initialize
      window.Cal("init", {
        origin: "http://localhost:3000"  // ← your self-hosted Cal.com
      })

      // Load inline embed
      window.Cal("inline", {
        elementOrSelector: "#cal-booking-embed",
        calLink: "sappau" // ← your Cal.com username
      })

      // UI customizations
      window.Cal("ui", {
        styles: {
          branding: { brandColor: "#007bff" }
        },
        hideEventTypeDetails: false,
        layout: "month_view"  // or "week_view", "column_view"
      })

      embedLoaded.value = true
      console.log("Cal.com embed initialized successfully")
    } catch (err) {
      console.error("Cal.com embed initialization failed:", err)
    }
  }, 800)

  startSessionTimeout()
})

onUnmounted(() => {
  clearTimeout(timeoutId)
  clearTimeout(warningTimeoutId)
})

const startSessionTimeout = () => {
  clearTimeout(timeoutId)
  clearTimeout(warningTimeoutId)

  warningTimeoutId = setTimeout(() => {
    showTimeoutWarning.value = true
  }, 55 * 60 * 1000)

  timeoutId = setTimeout(() => {
    logout()
  }, 60 * 60 * 1000)
}

const extendSession = () => {
  showTimeoutWarning.value = false
  localStorage.setItem('auth_timestamp', Date.now().toString())
  startSessionTimeout()
}

const logout = () => {
  localStorage.removeItem('auth_timestamp')
  localStorage.removeItem('username')
  localStorage.removeItem('display_name')
  router.push('/')
}

const goHome = () => {
  router.push('/')
}

const refreshPage = () => {
  // Reload the current page to refresh the Cal.com embed
  window.location.reload()
}

// Watch for theme changes and update Cal.com embed if possible
watch(isDark, (newIsDark) => {
  if (embedLoaded.value && window.Cal) {
    try {
      // Update Cal.com embed theme based on current theme
      window.Cal("ui", {
        styles: {
          branding: { 
            brandColor: newIsDark ? "#60a5fa" : "#3b82f6" 
          }
        },
        hideEventTypeDetails: false,
        layout: "month_view"
      })
    } catch (err) {
      console.warn("Could not update Cal.com embed theme:", err)
    }
  }
})
</script>
<style scoped>
.booking-container {
  min-height: 100vh;
  background: var(--color-background);
  padding: 2rem;
  box-sizing: border-box;
  position: relative;
}

.refresh-controls {
  position: absolute;
  top: 120px; /* Positioned just above booking main content */
  right: 2rem;
  z-index: 100;
}

.refresh-btn.floating {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-textPrimary);
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.refresh-btn.floating:hover {
  background: var(--color-card);
  border-color: var(--color-primary);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.25);
}

.refresh-btn.floating:active {
  transform: translateY(0) scale(0.95);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.15);
}

.refresh-btn.floating svg {
  width: 20px;
  height: 20px;
  color: var(--color-primary);
  transition: color 0.2s ease-in-out;
}

.refresh-btn.floating:hover svg {
  color: var(--color-primaryHover);
}

.booking-controls {
  max-width: 1200px;
  margin: 0 auto 2rem;
}

.control-buttons {
  display: flex;
  gap: 1rem;
  justify-content: flex-start;
}

.control-btn {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  color: var(--color-textPrimary);
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: 0.025em;
}

.control-btn:hover {
  background: var(--color-card);
  border-color: var(--color-primary);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
}

.control-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
}

.control-btn svg {
  width: 20px;
  height: 20px;
  color: var(--color-primary);
  transition: color 0.2s ease-in-out;
}

.control-btn:hover svg {
  color: var(--color-primaryHover);
}

.home-btn {
  background: linear-gradient(135deg, var(--color-surface), var(--color-card));
}

.home-btn:hover {
  background: linear-gradient(135deg, var(--color-card), var(--color-surface));
}

.refresh-btn {
  background: linear-gradient(135deg, var(--color-surface), var(--color-card));
}

.refresh-btn:hover {
  background: linear-gradient(135deg, var(--color-card), var(--color-surface));
}

.booking-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 0;
}

.booking-content {
  background: var(--color-card);
  border-radius: 12px;
  box-shadow: 
    0 10px 15px -3px var(--color-shadowLight),
    0 4px 6px -2px var(--color-shadowLight);
  overflow: hidden;
  min-height: 70vh;
  position: relative;
  padding: 1rem;
}

.iframe-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 70vh;
  background: var(--color-surface);
  border-radius: 8px;
}

/* Mobile-specific scrolling for iframe wrapper */
@media (max-width: 768px) {
  .booking-content {
    overflow: visible;
    max-height: 80vh;
  }
  
  .iframe-wrapper {
    overflow-y: auto;
    max-height: 75vh;
    -webkit-overflow-scrolling: touch;
  }
  
  #cal-booking-embed {
    height: auto;
    min-height: 80vh;
  }
  
  #cal-booking-embed iframe {
    height: auto;
    min-height: 80vh;
  }
}

#cal-booking-embed {
  width: 100%;
  height: 100%;
  min-height: 70vh;
  border: none;
  display: block;
}

/* Ensure Cal.com embed inherits theme colors */
#cal-booking-embed iframe {
  width: 100%;
  height: 100%;
  min-height: 70vh;
  border: none;
}

.loading {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(4px);
  z-index: 10;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--color-border);
  border-radius: 50%;
  border-top-color: var(--color-primary);
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 1rem;
}

.loading p {
  margin: 0;
  color: var(--color-primary);
  font-weight: 600;
  font-size: 0.875rem;
}

.timeout-warning {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: var(--color-card);
  border: 1px solid var(--color-warning);
  padding: 1rem 1.5rem;
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px var(--color-shadowMedium);
  z-index: 1000;
  animation: slideIn 0.3s ease-out;
}

.warning-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.warning-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: var(--color-warning);
}

.warning-text p {
  margin: 0;
  color: var(--color-textPrimary);
  font-weight: 500;
  font-size: 0.875rem;
}

.extend-btn {
  padding: 0.625rem 1rem;
  background: var(--color-primary);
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

.extend-btn:hover {
  background: var(--color-primaryHover);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.extend-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.2);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

@media (max-width: 768px) {
  .booking-container {
    padding: 1rem;
  }
  
  .booking-main {
    padding: 1rem 0;
  }
  
  .timeout-warning {
    bottom: 1rem;
    left: 1rem;
    right: 1rem;
    transform: none;
    max-width: 100%;
  }
  
  .warning-content {
    flex-direction: column;
    text-align: center;
    gap: 0.75rem;
  }
}
</style>
