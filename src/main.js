import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // Импортируем роутер из папки router

const app = createApp(App)

// Подключаем роутер к приложению
app.use(router)

// Монтируем приложение в div#app (в index.html)
app.mount('#app')