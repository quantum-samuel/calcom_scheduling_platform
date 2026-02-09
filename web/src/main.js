import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useTheme } from './composables/useTheme'

const app = createApp(App)

// Initialize theme system
const { setTheme } = useTheme()

app.use(createPinia())
app.use(router)

app.mount('#app')
