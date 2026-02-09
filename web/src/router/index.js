import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'      // ← use this for login
import BookingView from '../views/BookingView.vue'

const isAuthenticated = () => {
  const authTime = localStorage.getItem('auth_timestamp')
  if (!authTime) return false
  const now = Date.now()
  const SESSION_DURATION = 60 * 60 * 1000 // 60 minutes
  return now - Number(authTime) < SESSION_DURATION
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView    // ← correct
    },
    {
      path: '/booking',
      name: 'booking',
      component: BookingView,
      meta: { requiresAuth: true }
    }
  ]
})

// Navigation guard (your code is fine here)
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    if (isAuthenticated()) {
      next()
    } else {
      localStorage.removeItem('auth_timestamp')
      next('/')
    }
  } else {
    next()
  }
})

export default router