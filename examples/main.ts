import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import TSDataGridPlugin from '../src/plugin'
import '../src/styles/index.scss'

const app = createApp(App)
app.use(TSDataGridPlugin)
app.use(router)
app.mount('#app')